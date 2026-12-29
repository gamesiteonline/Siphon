package main

import (
	"bytes"
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strconv"
	"sync/atomic"
	"testing"
	"time"
)

func TestFiles(t *testing.T) {
	data := bytes.Repeat([]byte("siphon\n0123456789"), 510000)
	for _, mode := range []string{"ranges", "ignore", "change", "short", "busy"} {
		t.Run(mode, func(t *testing.T) {
			var count atomic.Int32
			s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				count.Add(1)
				w.Header().Set("ETag", `"same"`)
				switch mode {
				case "ignore":
					w.Write(data)
					return
				case "change":
					if r.Header.Get("If-Range") != "" {
						w.Header().Set("ETag", `"other"`)
					}
				case "short":
					w.Header().Set("Content-Length", strconv.Itoa(len(data)+20))
					w.Write(data[:200])
					return
				case "busy":
					w.WriteHeader(429)
					return
				}
				http.ServeContent(w, r, "file", time.Time{}, bytes.NewReader(data))
			}))
			defer s.Close()
			dir := t.TempDir()
			orig := dir + "/demo.bin"
			os.WriteFile(orig, []byte("keep"), 0600)
			dest, e := download(context.Background(), dir, s.URL+"/demo.bin", 16)
			if mode == "short" || mode == "busy" {
				files, _ := os.ReadDir(dir)
				if e == nil || len(files) != 1 {
					t.Fatal("published incomplete file")
				}
				return
			}
			if e != nil {
				t.Fatal(e)
			}
			x, _ := os.ReadFile(dest)
			if !bytes.Equal(x, data) {
				t.Fatal("corruption")
			}
			x, _ = os.ReadFile(orig)
			if string(x) != "keep" {
				t.Fatal("overwritten")
			}
			if mode == "ranges" && count.Load() != 9 {
				t.Fatal(count.Load())
			}
			if mode == "change" && count.Load() < 3 {
				t.Fatal("no fallback")
			}
		})
	}
}
func TestThrottled(t *testing.T) {
	if os.Getenv("SIPHON_BENCH") == "" {
		t.Skip()
	}
	const size = 128 << 20
	buf := make([]byte, 64<<10)
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var lo, hi int
		if _, err := fmt.Sscanf(r.Header.Get("Range"), "bytes=%d-%d", &lo, &hi); err != nil {
			w.WriteHeader(400)
			return
		}
		w.Header().Set("ETag", `"same"`)
		w.Header().Set("Content-Range", fmt.Sprintf("bytes %d-%d/%d", lo, hi, size))
		w.WriteHeader(206)
		for n := hi - lo + 1; n > 0; n -= len(buf) {
			time.Sleep(10 * time.Millisecond)
			w.Write(buf[:min(n, len(buf))])
		}
	}))
	defer s.Close()
	for _, parts := range []int{8, 16, 16, 8, 8, 16} {
		start := time.Now()
		name, err := download(context.Background(), t.TempDir(), s.URL+"/file", parts)
		if err != nil {
			t.Fatal(err)
		}
		f, e := os.Stat(name)
		if e != nil || f.Size() != size {
			t.Fatal("incomplete")
		}
		t.Logf("%d parts %.3f seconds", parts, time.Since(start).Seconds())
		os.Remove(name)
	}
}
