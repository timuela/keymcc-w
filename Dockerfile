# Use a Debian-based Node image
FROM node:20-bullseye

# Enable 32-bit architecture and install Wine
RUN dpkg --add-architecture i386 && \
    apt-get update && \
    apt-get install -y --no-install-recommends wine wine32 xvfb cabextract xauth wget \
    libx11-6:i386 libxext6:i386 libxrender1:i386 libxtst6:i386 libxi6:i386 && \
    rm -rf /var/lib/apt/lists/*

# Set up Wine prefix
ENV WINEPREFIX=/wine
ENV WINEARCH=win32
ENV WINEDEBUG=-all

# Initialize Wine and install VB6 runtime via Winetricks
RUN wineboot --init && \
    wineserver -w && \
    wget https://raw.githubusercontent.com/Winetricks/winetricks/master/src/winetricks -O /usr/local/bin/winetricks && \
    chmod +x /usr/local/bin/winetricks && \
    xvfb-run -a winetricks -q vb6run mfc42 vcrun6

WORKDIR /app

# Copy the Wine dependencies and register the COM DLL
COPY wine-deps /app/wine-deps
RUN wine copy "C:\\windows\\system32\\cmd.exe" "/app/wine-deps/dummy.exe" || true
RUN cp /app/wine-deps/*.dll /wine/drive_c/windows/system32/ && \
    cp /app/wine-deps/*.ocx /wine/drive_c/windows/system32/ || true; \
    xvfb-run -a wine regsvr32 /s "C:\\windows\\system32\\zkemkeeper.dll" || true; \
    xvfb-run -a wine regsvr32 /s "C:\\windows\\system32\\biokey.ocx" || true; \
    xvfb-run -a wine regsvr32 /s "C:\\windows\\system32\\WiseEyeExtDevice.dll" || true; \
    wineserver -w

# Copy package.json and install Node dependencies
COPY package.json ./
RUN npm install

# Copy the rest of the Node application (including front-end and the pre-published KeyGeneratorCLI)
COPY . .

# Expose the API port
EXPOSE 10000

# Start xvfb (Wine sometimes needs X11 for COM initialization) and the Node server
CMD npm start
