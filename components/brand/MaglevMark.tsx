import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Pressable, StyleSheet, View, useWindowDimensions, type HostInstance } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { haptic } from '../../constants/haptics';
import { useTheme } from '../../context/ThemeContext';
import { useReduceMotion } from '../motion/useReduceMotion';
import { claimArrival, createTapGate, hitSlopFor } from './markMotion';
import { MARK_CYAN } from './markPaths';
import { CRUISE_MS, ENTRY, JET_RATIO, LAUNCH_MS, cruiseTimes, drift, flightPath, launchTimes, thrust, trails } from './flight';

export interface MaglevMarkProps {
  height?: number;
  cruising?: boolean;
  tappable?: boolean;
  arrive?: boolean;
}

export function useMarkInk() {
  const { colors, dark } = useTheme();
  return { body: colors.text, lines: dark ? MARK_CYAN : colors.download };
}

const plane = require('../../assets/brand/siphon-jet.png');

/** The fuselage is rigid. Four separate exhaust plumes shed light at different times. */
export function JetArt({ height, width = height * JET_RATIO, clock }: {
  height: number; width?: number; clock?: Animated.Value;
}) {
  const ink = useMarkInk();
  const x = width - height;
  const pulse = clock?.interpolate({ inputRange: cruiseTimes, outputRange: thrust });
  return (
    <View style={{ width, height }} pointerEvents="none" accessible={false}>
      {trails.map(({ y, length, offset, alpha }, i) => {
        const wing = i === 0 || i === 3;
        const end = x + (wing ? 0.28 : 0.21) * height;
        const w = length * height;
        const h = Math.max(1, height * (wing ? 0.06 : 0.105));
        const center = y * height - h / 2;
        const flash = clock?.interpolate({
          inputRange: [0, offset, offset + 0.17, 1],
          outputRange: [0, 0, -0.48 * w, -0.48 * w],
        });
        const fade = clock?.interpolate({
          inputRange: [0, offset, offset + 0.04, offset + 0.17, 1],
          outputRange: [0, 0, alpha, 0, 0],
        });
        return (
          <React.Fragment key={i}>
            <Animated.View style={{
              position: 'absolute', top: center, left: end - w, width: w, height: h,
              opacity: pulse ?? alpha, transformOrigin: 'right center', transform: [{ scaleX: pulse ?? 0.86 }],
            }}>
              <Svg width={w} height={h} viewBox="0 0 100 10" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="exhaust" x1="0%" x2="100%" y1="0%" y2="0%">
                    <Stop offset="0" stopColor={ink.lines} stopOpacity={0} />
                    <Stop offset="0.65" stopColor={ink.lines} />
                    <Stop offset="1" stopColor={ink.body} />
                  </LinearGradient>
                </Defs>
                <Path d="M0 5 L100 0 V10 Z" fill="url(#exhaust)" />
              </Svg>
            </Animated.View>
            {clock ? (
              <Animated.View style={{
                position: 'absolute', top: center + (wing ? -h : h), left: end - w * 0.57,
                height: Math.max(0.7, height * 0.022), width: w * 0.34, borderRadius: h,
                backgroundColor: ink.lines, opacity: fade, transform: [{ translateX: flash ?? 0 }],
              }} />
            ) : null}
          </React.Fragment>
        );
      })}
      <Image source={plane} resizeMode="contain" fadeDuration={0} accessible={false}
        style={{ position: 'absolute', right: 0, top: 0, width: height, height }} />
    </View>
  );
}

/** Preserve the original app's arrival, active-transfer burst and tap-to-launch gestures. */
export function MaglevMark({ height = 96, cruising = false, tappable = false, arrive = false }: MaglevMarkProps) {
  const reduce = useReduceMotion();
  const { width: screenWidth } = useWindowDimensions();
  const width = height * JET_RATIO;
  const root = useRef<HostInstance>(null);
  const gate = useRef(createTapGate()).current;
  const clock = useRef(new Animated.Value(0)).current;
  const launch = useRef(new Animated.Value(0)).current;
  const [waiting, setWaiting] = useState(() => arrive && claimArrival() && gate.tryStart());
  const [shot, setShot] = useState<{ path: number[]; start: number } | null>(null);
  const run = cruising && !reduce && !waiting && !shot;

  useEffect(() => {
    if (!run) return;
    const anim = Animated.loop(Animated.timing(clock, {
      toValue: 1, duration: CRUISE_MS, easing: Easing.linear, useNativeDriver: true, isInteraction: false,
    }));
    anim.start();
    return () => { anim.stop(); clock.setValue(0); };
  }, [clock, run]);

  const play = useCallback((start: number) => {
    const begin = (x: number) => {
      if (!gate.busy) return;
      const origin = Number.isFinite(x) ? x : 0;
      launch.setValue(start);
      setShot({ start, path: flightPath(origin + width, screenWidth - origin + height, height) });
      setWaiting(false);
    };
    if (root.current) root.current.measureInWindow(begin);
    else begin(0);
  }, [gate, height, launch, screenWidth, width]);

  useEffect(() => {
    if (!shot) return;
    const finish = () => { gate.finish(); setShot(null); };
    if (reduce) { finish(); return; }
    const anim = Animated.timing(launch, {
      toValue: 1, duration: (1 - shot.start) * LAUNCH_MS, easing: Easing.linear, useNativeDriver: true, isInteraction: false, // design-exception: only animate the remaining distance of a jet launch.
    });
    anim.start(({ finished }) => { if (finished) finish(); });
    return () => anim.stop();
  }, [gate, launch, shot, reduce]);

  const asked = useRef(false);
  const onLayout = useCallback(() => {
    if (!waiting || asked.current) return;
    asked.current = true;
    const skip = () => { gate.finish(); setWaiting(false); };
    AccessibilityInfo.isReduceMotionEnabled().then(on => on || reduce ? skip() : play(ENTRY)).catch(skip);
  }, [waiting, gate, reduce, play]);

  useEffect(() => {
    if (!waiting) return;
    const t = setTimeout(() => { gate.finish(); setWaiting(false); }, 1000);
    return () => clearTimeout(t);
  }, [waiting, gate]);

  const onPress = () => {
    if (!gate.tryStart()) return;
    haptic('tap');
    if (reduce) gate.finish();
    else play(0);
  };

  const translateX = shot ? launch.interpolate({ inputRange: launchTimes, outputRange: shot.path })
    : run ? clock.interpolate({ inputRange: cruiseTimes, outputRange: drift.map(v => v * height) }) : 0;
  const box = { width, height, zIndex: shot ? 1 : 0 };
  const art = (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: waiting ? 0 : 1, transform: [{ translateX }] }]}>
      <JetArt height={height} clock={run ? clock : shot ? launch : undefined} />
    </Animated.View>
  );
  const a11y = { accessible: true, accessibilityRole: 'image', accessibilityLabel: 'Siphon' } as const;
  return tappable ? (
    <Pressable ref={root} style={box} onPress={onPress} onLayout={onLayout} hitSlop={hitSlopFor(width, height)} {...a11y}>
      {art}
    </Pressable>
  ) : (
    <View ref={root} style={box} onLayout={onLayout} collapsable={false} {...a11y}>{art}</View>
  );
}
