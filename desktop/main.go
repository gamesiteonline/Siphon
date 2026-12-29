// Siphon desktop | Fahad Mohammed, gamesiteonline. GPL-3.0-only.
package main

import (
	"context"
	_ "embed"
	"errors"
	"flag"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path"
	"path/filepath"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"sync"
	"time"
)

//go:embed desk.html
var page string
var clean = regexp.MustCompile("[^a-zA-Z0-9._ -]+")
var badPart = errors.New("inconsistent byte range")
var httpClient = &http.Client{Transport: &http.Transport{Proxy: http.ProxyFromEnvironment, DialContext: (&net.Dialer{Timeout: 15 * time.Second, KeepAlive: 30 * time.Second}).DialContext, ResponseHeaderTimeout: 25 * time.Second, TLSHandshakeTimeout: 15 * time.Second, ForceAttemptHTTP2: true, DisableCompression: true}, CheckRedirect: func(r *http.Request, via []*http.Request) error {
	if len(via) > 6 || r.URL.User != nil || via[0].URL.Scheme == "https" && r.URL.Scheme != "https" {
		return errors.New("redirect refused")
	}
	return nil
}}

func request(ctx context.Context, raw, rng, etag string) (*http.Response, error) {
	req, e := http.NewRequestWithContext(ctx, "GET", raw, nil)
	if e != nil {
		return nil, e
	}
	req.Header.Set("Accept-Encoding", "identity")
	req.Header.Set("User-Agent", "Siphon/1.1")
	if rng != "" {
		req.Header.Set("Range", "bytes="+rng)
	}
	if etag != "" {
		req.Header.Set("If-Range", etag)
	}
	return httpClient.Do(req)
}
func span(ctx context.Context, f *os.File, raw, tag string, lo, hi, total int64) error {
	rng := fmt.Sprintf("%d-%d", lo, hi)
	r, e := request(ctx, raw, rng, tag)
	if e != nil {
		return e
	}
	defer r.Body.Close()
	if r.StatusCode == 429 || r.StatusCode == 503 {
		return errors.New("server busy, retry later")
	}
	if r.StatusCode != 206 || r.Header.Get("Content-Range") != fmt.Sprintf("bytes %s/%d", rng, total) || r.Header.Get("ETag") != tag {
		return badPart
	}
	n, e := io.Copy(io.NewOffsetWriter(f, lo), io.LimitReader(r.Body, hi-lo+1))
	if e != nil {
		return e
	}
	if n != hi-lo+1 {
		return io.ErrUnexpectedEOF
	}
	return nil
}
func parallel(ctx context.Context, f *os.File, raw, tag string, size int64, parts int) error {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	var wg sync.WaitGroup
	var first error
	var once sync.Once
	for i := 0; i < parts; i++ {
		lo := int64(i) * size / int64(parts)
		hi := int64(i+1)*size/int64(parts) - 1
		wg.Add(1)
		go func() {
			defer wg.Done()
			if e := span(ctx, f, raw, tag, lo, hi, size); e != nil {
				once.Do(func() { first = e; cancel() })
			}
		}()
	}
	wg.Wait()
	return first
}
func single(r *http.Response, f *os.File) error {
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return fmt.Errorf("server returned HTTP %d", r.StatusCode)
	}
	if e := f.Truncate(0); e != nil {
		return e
	}
	n, e := io.Copy(f, r.Body)
	if e == nil && r.ContentLength >= 0 && n != r.ContentLength {
		return io.ErrUnexpectedEOF
	}
	return e
}
func fetch(ctx context.Context, f *os.File, raw string, limit int) error {
	if limit > 1 {
		r, e := request(ctx, raw, "0-0", "")
		if e != nil {
			return e
		}
		if r.StatusCode == 200 {
			return single(r, f)
		}
		r.Body.Close()
		if r.StatusCode == 429 || r.StatusCode == 503 {
			return errors.New("server busy, retry later")
		}
		size, err := strconv.ParseInt(strings.TrimPrefix(r.Header.Get("Content-Range"), "bytes 0-0/"), 10, 64)
		tag := r.Header.Get("ETag")
		if err == nil && r.StatusCode == 206 && r.Header.Get("Content-Range") == fmt.Sprintf("bytes 0-0/%d", size) && size >= 8<<20 && len(tag) > 2 && strings.HasPrefix(tag, "\"") && strings.HasSuffix(tag, "\"") {
			if size < 128<<20 && limit > 8 {
				limit = 8
			}
			e = parallel(ctx, f, r.Request.URL.String(), tag, size, limit)
			if !errors.Is(e, badPart) {
				return e
			}
		}
	}
	r, e := request(ctx, raw, "", "")
	if e != nil {
		return e
	}
	return single(r, f)
}
func download(ctx context.Context, folder, raw string, limit int) (string, error) {
	u, e := url.Parse(raw)
	if e != nil || u.Hostname() == "" || u.User != nil || (u.Scheme != "http" && u.Scheme != "https") {
		return "", errors.New("use a direct HTTP or HTTPS file link")
	}
	name := strings.Trim(clean.ReplaceAllString(path.Base(u.Path), "_"), ". ")
	if len(name) == 0 || len(name) > 160 || !filepath.IsLocal(name) {
		name = "download.bin"
	}
	if e = os.MkdirAll(folder, 0755); e != nil {
		return "", e
	}
	f, e := os.CreateTemp(folder, ".siphon-*.part")
	if e != nil {
		return "", e
	}
	defer os.Remove(f.Name())
	defer f.Close()
	if e = fetch(ctx, f, raw, limit); e != nil {
		return "", e
	}
	if e = f.Sync(); e != nil {
		return "", e
	}
	if e = f.Close(); e != nil {
		return "", e
	}
	for i := 0; i < 1000; i++ {
		dest := filepath.Join(folder, name)
		if i > 0 {
			dest = filepath.Join(folder, fmt.Sprintf("%d-%s", i, name))
		}
		// An atomic hard link never replaces another download, even in a race.
		if e = os.Link(f.Name(), dest); e == nil {
			return dest, nil
		} else if !os.IsExist(e) {
			return "", e
		}
	}
	return "", errors.New("too many copies in the destination folder")
}
func main() {
	home, _ := os.UserHomeDir()
	dir := flag.String("dir", filepath.Join(home, "Downloads", "Siphon"), "save directory")
	limit := flag.Int("parts", 16, "maximum parallel parts (1–16)")
	flag.Parse()
	if *limit < 1 || *limit > 16 {
		fmt.Fprintln(os.Stderr, "Select 1–16 parts")
		os.Exit(2)
	}
	if flag.NArg() > 0 {
		name, e := download(context.Background(), *dir, flag.Arg(0), *limit)
		if e != nil {
			fmt.Fprintln(os.Stderr, e)
			os.Exit(1)
		}
		fmt.Println(name)
		return
	}
	if e := desk(*dir, *limit); e != nil {
		fmt.Fprintln(os.Stderr, e)
		os.Exit(1)
	}
}
func desk(folder string, limit int) error {
	l, e := net.Listen("tcp", "127.0.0.1:0")
	if e != nil {
		return e
	}
	defer l.Close()
	host := l.Addr().String()
	base := "http://" + host
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'")
		w.Header().Set("Cache-Control", "no-store")
		if r.Host != host || r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		if r.Method == "GET" {
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			io.WriteString(w, page)
			return
		}
		if r.Method != "POST" || r.Header.Get("Origin") != base || r.Header.Get("X-Siphon") != "1" {
			http.Error(w, "Forbidden", 403)
			return
		}
		b, e := io.ReadAll(http.MaxBytesReader(w, r.Body, 16384))
		if e != nil {
			http.Error(w, "Link too long", 400)
			return
		}
		dest, e := download(r.Context(), folder, strings.TrimSpace(string(b)), limit)
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		if e != nil {
			http.Error(w, "Download failed. Check the link, disk space and server limits.", 400)
			return
		}
		fmt.Fprint(w, "Saved to "+dest)
	})
	fmt.Printf("Siphon is running at %s\nClose this process to stop it.\n", base)
	switch runtime.GOOS {
	case "darwin":
		e = exec.Command("open", base).Start()
	case "windows":
		e = exec.Command("rundll32", "url.dll,FileProtocolHandler", base).Start()
	default:
		e = exec.Command("xdg-open", base).Start()
	}
	if e != nil {
		fmt.Println("Open the address above in a local browser.")
	}
	srv := http.Server{Handler: h, ReadHeaderTimeout: 8 * time.Second, IdleTimeout: time.Minute}
	return srv.Serve(l)
}
