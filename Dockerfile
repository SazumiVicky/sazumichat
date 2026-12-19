FROM gradle:8.9-jdk17 AS sazumi_apk_builder
ENV ANDROID_HOME=/opt/android-sdk
ENV PATH="${PATH}:${ANDROID_HOME}/cmdline-tools/latest/bin:${ANDROID_HOME}/platform-tools"
RUN apt-get update && apt-get install -y --no-install-recommends curl unzip ca-certificates && rm -rf /var/lib/apt/lists/*
RUN mkdir -p "${ANDROID_HOME}/cmdline-tools" && \
    curl -fSL "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip" -o /tmp/cmdtools.zip && \
    unzip -q /tmp/cmdtools.zip -d "${ANDROID_HOME}/cmdline-tools" && \
    mv "${ANDROID_HOME}/cmdline-tools/cmdline-tools" "${ANDROID_HOME}/cmdline-tools/latest" && \
    rm -f /tmp/cmdtools.zip
RUN yes | sdkmanager --licenses > /dev/null 2>&1 || true
RUN sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"
WORKDIR /src/android-app
COPY android-app/ .
RUN java -Djava.awt.headless=true gen_icon.java
RUN gradle assembleDebug --no-daemon

FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg curl ca-certificates && rm -rf /var/lib/apt/lists/*
RUN ARCH=$(dpkg --print-architecture) && \
    if [ "$ARCH" = "arm64" ]; then PKG_ARCH="arm64"; else PKG_ARCH="x64"; fi && \
    curl -fSL "https://github.com/shaka-project/shaka-packager/releases/latest/download/packager-linux-${PKG_ARCH}" -o /usr/local/bin/packager && \
    chmod +x /usr/local/bin/packager
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
RUN mkdir -p /app/public/downloads
COPY --from=sazumi_apk_builder /src/android-app/app/build/outputs/apk/debug/app-debug.apk /app/public/downloads/sazumi-chat.apk
EXPOSE 3000
CMD ["node", "server.js"]
