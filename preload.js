const { contextBridge, ipcRenderer } = require('electron');

/**
 * Exposes Electron API to the renderer process through context isolation
 */
contextBridge.exposeInMainWorld('electronAPI', {
    windowMinimize: () => ipcRenderer.invoke('window-minimize'),
    windowMaximize: () => ipcRenderer.invoke('window-maximize'),
    windowClose: () => ipcRenderer.invoke('window-close'),
    windowIsMaximized: () => ipcRenderer.invoke('window-is-maximized'),

    selectImages: () => ipcRenderer.invoke('select-images'),
    selectCombinerFiles: () => ipcRenderer.invoke('select-combiner-files'),
    selectFolder: (includeSubdirectories, copyNonImages) => ipcRenderer.invoke('select-folder', includeSubdirectories, copyNonImages),
    selectOutputFolder: (defaultPath) => ipcRenderer.invoke('select-output-folder', defaultPath),
    getDefaultOutputFolder: (sourceFiles) => ipcRenderer.invoke('get-default-output-folder', sourceFiles),
    browseForOutputFolder: (options) => ipcRenderer.invoke('browse-for-output-folder', options),
    validateOutputFolder: (folderPath) => ipcRenderer.invoke('validate-output-folder', folderPath),
    createOutputDirectory: (outputPath) => ipcRenderer.invoke('create-output-directory', outputPath),
    writeFile: (filePath, data) => ipcRenderer.invoke('write-file', filePath, data),
    copyFile: (sourcePath, destPath) => ipcRenderer.invoke('copy-file', sourcePath, destPath),
    selectWatermark: () => ipcRenderer.invoke('select-watermark'),
    checkPathExists: (filePath) => ipcRenderer.invoke('check-path-exists', filePath),
    getFileStats: (filePath) => ipcRenderer.invoke('get-file-stats', filePath),
    openFolder: (folderPath) => ipcRenderer.invoke('open-folder', folderPath),
    showItemInFolder: (filePath) => ipcRenderer.invoke('show-item-in-folder', filePath),

    getSystemLanguage: () => ipcRenderer.invoke('get-system-language'),
    getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
    getAppVersion: () => ipcRenderer.invoke('get-app-version'),

    saveSettings: (settings, filePath) => ipcRenderer.invoke('save-settings', settings, filePath),
    loadSettings: (filePath) => ipcRenderer.invoke('load-settings', filePath),

    showErrorDialog: (title, message, detail) => ipcRenderer.invoke('show-error-dialog', title, message, detail),
    showInfoDialog: (title, message, detail) => ipcRenderer.invoke('show-info-dialog', title, message, detail),
    showWarningDialog: (title, message, buttons) => ipcRenderer.invoke('show-warning-dialog', title, message, buttons),
    showQuestionDialog: (title, message, buttons) => ipcRenderer.invoke('show-question-dialog', title, message, buttons),

    checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
    downloadUpdate: () => ipcRenderer.invoke('download-update'),
    installUpdate: () => ipcRenderer.invoke('install-update'),
    getUpdateInfo: () => ipcRenderer.invoke('get-update-info'),

    cancelProcessing: () => ipcRenderer.invoke('cancel-processing'),
    processImageSharp: (fileData) => ipcRenderer.invoke('process-image-sharp', fileData),
    combineImages: (combineData) => ipcRenderer.invoke('combine-images', combineData),
    extractPdfPages: (pdfData) => ipcRenderer.invoke('extract-pdf-pages', pdfData),
    writeTempFile: (fileName, data) => ipcRenderer.invoke('write-temp-file', fileName, data),
    deleteFile: (filePath) => ipcRenderer.invoke('delete-file', filePath),
    openDevTools: () => ipcRenderer.invoke('open-dev-tools'),

    onUpdateChecking: (callback) => {
        ipcRenderer.on('update-checking', (event) => callback());
    },
    onUpdateAvailable: (callback) => {
        ipcRenderer.on('update-available', (event, info) => callback(info));
    },
    onUpdateNotAvailable: (callback) => {
        ipcRenderer.on('update-not-available', (event, info) => callback(info));
    },
    onUpdateError: (callback) => {
        ipcRenderer.on('update-error', (event, err) => callback(err));
    },
    onUpdateDownloadProgress: (callback) => {
        ipcRenderer.on('update-download-progress', (event, progressObj) => callback(progressObj));
    },
    onUpdateDownloaded: (callback) => {
        ipcRenderer.on('update-downloaded', (event, info) => callback(info));
    },
    onProcessingCancelled: (callback) => {
        ipcRenderer.on('processing-cancelled', (event) => callback());
    },

    removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});

/**
 * Expose Sharp image processing library to the renderer process
 */
try {
    contextBridge.exposeInMainWorld('sharp', require('sharp'));
} catch (error) {
    contextBridge.exposeInMainWorld('sharp', null);
}

/**
 * Expose PDF-Poppler library to the renderer process
 */
try {
    contextBridge.exposeInMainWorld('pdfPoppler', require('pdf-poppler'));
} catch (error) {
    contextBridge.exposeInMainWorld('pdfPoppler', null);
}

/**
 * Expose EXIFR library to the renderer process
 */
try {
    contextBridge.exposeInMainWorld('exifr', require('exifr'));
} catch (error) {
    contextBridge.exposeInMainWorld('exifr', null);
}

/**
 * Expose AI Upscaler library to the renderer process
 */
try {
    const Upscaler = require('upscaler');
    contextBridge.exposeInMainWorld('Upscaler', Upscaler);
} catch (error) {
    contextBridge.exposeInMainWorld('Upscaler', null);
}

/**
 * Expose UTIF2 TIFF library to the renderer process
 */
try {
    contextBridge.exposeInMainWorld('UTIF', require('utif2'));
} catch (error) {
    contextBridge.exposeInMainWorld('UTIF', null);
}

/**
 * Expose ExifTool library to the renderer process
 */
try {
    contextBridge.exposeInMainWorld('exiftool', require('exiftool-vendored'));
} catch (error) {
    contextBridge.exposeInMainWorld('exiftool', null);
}