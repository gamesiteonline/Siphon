# Siphon Desktop preview

A direct HTTP/HTTPS file downloader by Fahad Mohammed. Distributed under the repository's GPL-3.0 license. No telemetry, accounts or background service. This preview does not include the Android media extractor, cookies, BitTorrent or pause and resume.

## Run

Choose the build for your operating system and CPU. Verify SHA256SUMS.txt. The binaries do not carry a publisher signature or Apple notarization. Build from source if required by your security settings.

Open the Windows EXE, or make the binary executable on Mac/Linux and launch it in Terminal. With no arguments Siphon opens a local page served on a random loopback port. Keep that page open until completion. Stop the process to shut down the server. The local API checks the Host, Origin and a custom request header. It must stay on loopback. Only supply trusted direct links. Siphon never runs downloaded content.

    ./Siphon-linux-amd64 -dir ./downloads -parts 8 'https://example.org/file.zip'

The default folder is Downloads/Siphon under the current user's home. Use a writable filesystem with hard links. A free filename is chosen on collision. Files are written to a temporary file and only published when complete. Interrupted downloads have to be started again. A process killed abruptly may leave a hidden .part file. Signed links can appear in shell history or error output.

## Build and tests

Use the Go version in go.mod. From this directory run the following commands.

    go test ./...
    go build -o siphon .
    sh build.sh /path/to/output
    SIPHON_BENCH=1 go test -v -count=1 -run TestThrottled

The local benchmark serves a 128 MiB file and delays each connection by 10 ms per 64 KiB block. The three measured times with eight parts were 3.938, 3.721 and 3.848 seconds. With 16 parts they were 1.566, 2.002 and 1.780 seconds. This deliberately simulates a per-connection bottleneck. It says nothing about absolute internet speed or competing apps.

The file probe requests byte zero. Parallel requests require a strong ETag, a matching range and at least 8 MiB. The default ceiling rises from eight to 16 at 128 MiB. If a range changes, Siphon cancels parallel writes, discards the partial data and requests the full file. Busy responses stop the job.

## Docker

The downloadable image is for Linux x86-64 and contains a static binary and CA certificates. It runs a single command without exposing a server.

    docker load -i Siphon-docker-amd64.tar.gz
    docker run --rm --user "$(id -u):$(id -g)" -v "$PWD:/downloads" siphon:1.1.0 'https://example.org/file.zip'

To build the image locally, use `docker build -t siphon:1.1.0 .` in this directory instead of the load command. Replace the example URL with a direct file you may save.
