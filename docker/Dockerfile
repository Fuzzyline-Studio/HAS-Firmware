# HAS-Firmware 빌드 이미지. CI와 로컬(Windows/Mac/Linux)이 같은 이미지(digest)를 쓴다.
# 빌드 중에 인터넷에서 받지 않도록 플랫폼·툴체인·프레임워크를 미리 설치한다.
# 바꾸면 builder-image.yml이 새 이미지를 게시하고 toolchain/builder-image.txt 갱신 PR을 만든다.
FROM python:3.11.9-slim-bookworm@sha256:8fb099199b9f2d70342674bd9dbccd3ed03a258f26bbd1d556822c6dfc60c317

ENV DEBIAN_FRONTEND=noninteractive \
    LC_ALL=C.UTF-8 \
    LANG=C.UTF-8 \
    PYTHONDONTWRITEBYTECODE=1 \
    PLATFORMIO_CORE_DIR=/opt/platformio \
    PLATFORMIO_NO_ANSI=true \
    PLATFORMIO_SETTING_ENABLE_TELEMETRY=No \
    PLATFORMIO_SETTING_CHECK_PLATFORMIO_INTERVAL=36500 \
    HOME=/tmp

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates git g++ \
 && rm -rf /var/lib/apt/lists/*

RUN pip install --no-cache-dir platformio==6.1.19 esptool==4.8.1

COPY platformio-common.ini /opt/platformio-common.ini
COPY docker/prefetch /opt/prefetch
# 플랫폼·툴체인·프레임워크(수백 MB) 받기는 네트워크가 끊기면 실패하므로 3번까지 다시 시도한다.
RUN for i in 1 2 3; do pio pkg install -d /opt/prefetch -e prefetch && exit 0; echo "pkg install 재시도 $i/3"; sleep 15; done; exit 1
RUN pio run -d /opt/prefetch \
 && rm -rf /opt/prefetch/.pio \
 && chmod -R a+rwX /opt/platformio

WORKDIR /work
