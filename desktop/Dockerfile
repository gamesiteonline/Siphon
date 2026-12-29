FROM golang:1.27-alpine AS build
WORKDIR /src
COPY go.mod main.go desk.html ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /siphon .
FROM scratch
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --from=build /siphon /siphon
USER 65532:65532
ENTRYPOINT ["/siphon","-dir","/downloads"]
CMD ["-help"]
