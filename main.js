const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const os = require('os');
let sharp;
try {
    sharp = require('sharp');
} catch (error) {
    sharp = null;
}

let pdfPoppler;
try {
    pdfPoppler = require('pdf-poppler');
} catch (error) {
    pdfPoppler = null;
}

let exiftool;
try {
    const { ExifTool } = require('exiftool-vendored');
    exiftool = new ExifTool();
} catch (error) {
    exiftool = null;
}

/**
 * Generate a new filename based on rename configuration
 * @param {string} originalPath - Original file path
 * @param {Object} renameConfig - Rename configuration
 * @param {number} counter - Current counter value
 * @returns {string} New filename
 */
function generateRenamedFilename(originalPath, renameConfig, counter) {
    if (!renameConfig) {
        return path.basename(originalPath);
    }
    
    const originalName = path.basename(originalPath, path.extname(originalPath));
    const extension = path.extname(originalPath);
    
    let newName = renameConfig.pattern || '{original_name}';
    
    const now = new Date();
    const formatDateTime = (format) => {
        return format
            .replace('YYYY', now.getFullYear())
            .replace('MM', String(now.getMonth() + 1).padStart(2, '0'))
            .replace('DD', String(now.getDate()).padStart(2, '0'))
            .replace('HH', String(now.getHours()).padStart(2, '0'))
            .replace('mm', String(now.getMinutes()).padStart(2, '0'))
            .replace('ss', String(now.getSeconds()).padStart(2, '0'));
    };
    
    newName = newName
        .replace(/{original_name}/g, originalName)
        .replace(/{counter}/g, String(counter).padStart(renameConfig.counterPadding || 3, '0'))
        .replace(/{date}/g, formatDateTime('YYYY-MM-DD'))
        .replace(/{time}/g, formatDateTime('HH-mm-ss'))
        .replace(/{year}/g, now.getFullYear())
        .replace(/{month}/g, String(now.getMonth() + 1).padStart(2, '0'))
        .replace(/{day}/g, String(now.getDate()).padStart(2, '0'));
    
    newName = (renameConfig.prefix || '') + newName + (renameConfig.suffix || '');
    
    switch (renameConfig.case) {
        case 'lowercase':
            newName = newName.toLowerCase();
            break;
        case 'uppercase':
            newName = newName.toUpperCase();
            break;
        case 'titlecase':
            newName = newName.replace(/\w\S*/g, (txt) => 
                txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
            break;
    }
    
    if (renameConfig.replaceSpaces) {
        newName = newName.replace(/\s+/g, renameConfig.spaceReplacement || '_');
    }
    
    return newName + extension;
}

/**
 * Generate enhanced SVG watermark with color, outline, and shadow support
 * @param {Object} config - Enhanced watermark configuration
 * @param {number} currentWidth - Current image width
 * @param {number} currentHeight - Current image height
 * @returns {string} Enhanced SVG watermark
 */
function generateEnhancedTextWatermark(config, currentWidth, currentHeight) {
    const fontSize = calculateFontSize(config.fontSize || 'medium', currentWidth);
    const padding = 20;
    
    const estimatedTextWidth = Math.min(config.text.length * fontSize * 0.6, currentWidth * 0.8);
    const textHeight = fontSize + 40;
    
    const textColor = config.textColor || '#ffffff';
    const outlineColor = config.outlineColor || '#000000';
    const shadowColor = config.shadowColor || '#000000';
    const opacity = (config.opacity || 50) / 100;
    
    let svgContent = `<svg width="${estimatedTextWidth + padding * 2}" height="${textHeight + padding}" xmlns="http://www.w3.org/2000/svg">`;
    
    svgContent += '<defs>';
    
    if (config.shadow) {
        const shadowRgb = hexToRgb(shadowColor);
        svgContent += `
            <filter id="dropshadow" x="0" y="0" width="200%" height="200%">
                <feOffset result="offOut" in="SourceGraphic" dx="2" dy="2"/>
                <feColorMatrix result="matrixOut" in="offOut" type="matrix" 
                    values="0 0 0 0 ${shadowRgb.r / 255} 
                            0 0 0 0 ${shadowRgb.g / 255} 
                            0 0 0 0 ${shadowRgb.b / 255} 
                            0 0 0 0.6 0"/>
                <feGaussianBlur result="blurOut" in="matrixOut" stdDeviation="1"/>
                <feBlend in="SourceGraphic" in2="blurOut" mode="normal"/>
            </filter>
        `;
    }
    
    svgContent += '</defs>';
    
    const fontFamily = config.fontFamily || 'Arial';
    let textStyle = `font-family: ${fontFamily}, sans-serif; font-size: ${fontSize}px; font-weight: bold; text-anchor: middle; dominant-baseline: middle;`;
    let textElement = `<text x="${(estimatedTextWidth + padding * 2) / 2}" y="${(textHeight + padding) / 2}"`;
    
    if (config.shadow) {
        textElement += ` filter="url(#dropshadow)"`;
    }
    
    if (config.outline) {
        svgContent += `${textElement} style="${textStyle} fill: none; stroke: ${outlineColor}; stroke-width: 3; opacity: ${opacity};">${config.text}</text>`;
    }
    
    svgContent += `${textElement} style="${textStyle} fill: ${textColor}; opacity: ${opacity};">${config.text}</text>`;
    
    svgContent += '</svg>';
    return svgContent;
}

/**
 * Calculate font size based on size setting and image dimensions
 * @param {string} sizeString - Size setting ('small', 'medium', 'large', 'extra-large')
 * @param {number} imageWidth - Current image width
 * @returns {number} Font size in pixels
 */
function calculateFontSize(sizeString, imageWidth) {
    const baseSizes = {
        'small': 0.02,
        'medium': 0.04,
        'large': 0.06,
        'extra-large': 0.08
    };
    
    const ratio = baseSizes[sizeString] || baseSizes.medium;
    return Math.max(16, Math.min(120, imageWidth * ratio));
}

/**
 * Convert hex color to RGB object
 * @param {string} hex - Hex color string
 * @returns {Object} RGB color object
 */
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 };
}

/**
 * Calculate precise watermark positioning based on image and watermark dimensions
 * @param {number} imageWidth - Width of the base image
 * @param {number} imageHeight - Height of the base image
 * @param {number} watermarkWidth - Width of the watermark
 * @param {number} watermarkHeight - Height of the watermark
 * @param {string} position - Position setting ('top-left', 'top-right', 'bottom-left', 'bottom-right', 'center')
 * @returns {Object} Position object with left and top pixel coordinates
 */
function calculateWatermarkPosition(imageWidth, imageHeight, watermarkWidth, watermarkHeight, position) {
    const margin = 20;
    
    switch (position) {
        case 'top-left':
            return { left: margin, top: margin };
        case 'top-right':
            return { left: imageWidth - watermarkWidth - margin, top: margin };
        case 'bottom-left':
            return { left: margin, top: imageHeight - watermarkHeight - margin };
        case 'bottom-right':
            return { left: imageWidth - watermarkWidth - margin, top: imageHeight - watermarkHeight - margin };
        case 'center':
            return { 
                left: Math.floor((imageWidth - watermarkWidth) / 2), 
                top: Math.floor((imageHeight - watermarkHeight) / 2) 
            };
        default:
            return { left: imageWidth - watermarkWidth - margin, top: imageHeight - watermarkHeight - margin };
    }
}

let mainWindow;
let updateDownloaded = false;

/**
 * Creates the main application window
 */
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1000,
        minHeight: 600,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        icon: getIconPath(),
        show: false,
        frame: false,
        titleBarStyle: 'hidden',
        backgroundColor: '#0a0e1a',
        title: 'Image Optimizer'
    });

    mainWindow.setMenu(null);
    mainWindow.loadFile('index.html');

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        if (process.argv.includes('--dev') || process.env.NODE_ENV === 'development') {
            mainWindow.webContents.openDevTools();
        }

        if (!process.argv.includes('--dev')) {
            checkForUpdates();
        }
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });
}

/**
 * Gets the appropriate icon path for the current platform
 * @returns {string} Path to the icon file
 */
function getIconPath() {
    const iconPaths = {
        win32: 'assets/icon.ico',
        darwin: 'assets/icon.icns',
        linux: 'assets/icon.png'
    };

    const iconPath = iconPaths[process.platform] || iconPaths.linux;
    return path.join(__dirname, iconPath);
}

/**
 * Configures the auto-updater for the application
 */
function setupAutoUpdater() {
    if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
        return;
    }

    autoUpdater.autoDownload = false;
    autoUpdater.autoInstallOnAppQuit = true;
    
    autoUpdater.on('checking-for-update', () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('update-checking');
        }
    });

    autoUpdater.on('update-available', (info) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('update-available', info);
        }
    });

    autoUpdater.on('update-not-available', (info) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('update-not-available', info);
        }
    });

    autoUpdater.on('error', (err) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('update-error', err.message || err.toString());
        }
    });

    autoUpdater.on('download-progress', (progressObj) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('update-download-progress', progressObj);
        }
    });

    autoUpdater.on('update-downloaded', (info) => {
        updateDownloaded = true;
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('update-downloaded', info);
        }
    });
}

/**
 * Checks for available application updates
 */
function checkForUpdates() {
    if (process.platform === 'linux') {
        return;
    }

    if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
        return;
    }

    try {
        autoUpdater.checkForUpdatesAndNotify();
    } catch (error) {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('update-error', error.message || error.toString());
        }
    }
}

ipcMain.handle('check-for-updates', async () => {
    if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
        return { success: false, error: 'Updates disabled in development mode' };
    }

    try {
        const result = await autoUpdater.checkForUpdates();
        return { success: true, updateInfo: result };
    } catch (error) {
        return { success: false, error: error.message || error.toString() };
    }
});

ipcMain.handle('download-update', async () => {
    if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
        return { success: false, error: 'Updates disabled in development mode' };
    }

    try {
        await autoUpdater.downloadUpdate();
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message || error.toString() };
    }
});

ipcMain.handle('install-update', async () => {
    if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
        return { success: false, error: 'Updates disabled in development mode' };
    }

    try {
        if (updateDownloaded) {
            autoUpdater.quitAndInstall();
            return { success: true };
        } else {
            return { success: false, error: 'No update downloaded' };
        }
    } catch (error) {
        return { success: false, error: error.message || error.toString() };
    }
});

ipcMain.handle('get-update-info', async () => {
    try {
        return {
            success: true,
            version: app.getVersion(),
            updateDownloaded: updateDownloaded,
            platform: process.platform
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('window-minimize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.minimize();
    }
    return { success: true };
});

ipcMain.handle('window-maximize', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
        if (mainWindow.isMaximized()) {
            mainWindow.unmaximize();
        } else {
            mainWindow.maximize();
        }
    }
    return { success: true };
});

ipcMain.handle('window-close', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.close();
    }
    return { success: true };
});

ipcMain.handle('window-is-maximized', () => {
    return mainWindow && !mainWindow.isDestroyed() ? mainWindow.isMaximized() : false;
});

/**
 * Open file dialog to select image files
 * @returns {Promise<Object>} Selected files result
 */
ipcMain.handle('select-images', async () => {
    try {
        const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, {
            properties: ['openFile', 'multiSelections'],
            filters: [
                { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'tiff', 'tif', 'gif', 'avif', 'svg'] },
                { name: 'JPEG', extensions: ['jpg', 'jpeg'] },
                { name: 'PNG', extensions: ['png'] },
                { name: 'WebP', extensions: ['webp'] },
                { name: 'TIFF', extensions: ['tiff', 'tif'] },
                { name: 'GIF', extensions: ['gif'] },
                { name: 'AVIF', extensions: ['avif'] },
                { name: 'SVG', extensions: ['svg'] },
                { name: 'All Files', extensions: ['*'] }
            ],
            title: 'Select Images'
        });

        if (canceled) {
            return { success: false, canceled: true };
        }

        
        const files = [];
        for (const filePath of filePaths) {
            try {
                const stats = await fs.stat(filePath);
                const buffer = await fs.readFile(filePath);
                
                const fileInfo = {
                    path: filePath,
                    name: path.basename(filePath),
                    size: stats.size,
                    extension: path.extname(filePath).toLowerCase(),
                    directory: path.dirname(filePath),
                    isImage: isImageFile(filePath),
                    modified: stats.mtime,
                    created: stats.birthtime,
                    buffer: buffer
                };

                if (fileInfo.isImage) {
                    files.push(fileInfo);
                }
            } catch (error) {
            }
        }

        return { success: true, files };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('select-combiner-files', async () => {
    try {
        const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, {
            properties: ['openFile', 'multiSelections'],
            filters: [
                { name: 'Images & PDFs', extensions: ['jpg', 'jpeg', 'png', 'webp', 'tiff', 'tif', 'gif', 'avif', 'svg', 'pdf'] },
                { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'tiff', 'tif', 'gif', 'avif', 'svg'] },
                { name: 'PDF Files', extensions: ['pdf'] },
                { name: 'All Files', extensions: ['*'] }
            ],
            title: 'Select Images and PDF Files'
        });

        if (canceled) {
            return { success: false, canceled: true };
        }

        const files = [];
        for (const filePath of filePaths) {
            try {
                const stats = await fs.stat(filePath);
                const ext = path.extname(filePath).toLowerCase();
                const fileInfo = {
                    path: filePath,
                    name: path.basename(filePath),
                    size: stats.size,
                    extension: ext,
                    directory: path.dirname(filePath),
                    isImage: isImageFile(filePath),
                    isPDF: ext === '.pdf',
                    modified: stats.mtime,
                    created: stats.birthtime
                };

                if (fileInfo.isImage || fileInfo.isPDF) {
                    files.push(fileInfo);
                }
            } catch (error) {
            }
        }

        return { success: true, files };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('select-folder', async (event, includeSubdirectories = true, copyNonImages = false) => {
    try {
        const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, {
            properties: ['openDirectory'],
            title: 'Select Folder'
        });

        if (canceled) {
            return { success: false, canceled: true };
        }

        const folderPath = filePaths[0];
        const files = await scanFolderForImages(folderPath, includeSubdirectories);
        
        let nonImageFiles = [];
        if (copyNonImages) {
            nonImageFiles = await scanFolderForNonImages(folderPath, includeSubdirectories);
        }

        return {
            success: true,
            folder: folderPath,
            files,
            nonImageFiles
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

/**
 * Open folder dialog to select output directory
 * @param {Object} event - IPC event object
 * @param {string|null} [defaultPath=null] - Default directory path
 * @returns {Promise<Object>} Selected folder result
 */
ipcMain.handle('select-output-folder', async (event, defaultPath = null) => {
    try {
        const dialogOptions = {
            properties: ['openDirectory', 'createDirectory'],
            title: 'Select Output Folder'
        };

        if (defaultPath) {
            dialogOptions.defaultPath = defaultPath;
        }

        const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, dialogOptions);

        if (canceled) {
            return { success: false, canceled: true };
        }

        const selectedPath = filePaths[0];

        try {
            const stats = await fs.stat(selectedPath);
            if (!stats.isDirectory()) {
                return { success: false, error: 'Selected path is not a directory' };
            }
        } catch (error) {
            return { success: false, error: 'Cannot access selected directory' };
        }

        return { success: true, folder: selectedPath };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('get-default-output-folder', async (event, sourceFiles = []) => {
    try {
        let defaultFolder;

        if (sourceFiles.length > 0) {
            const firstFileDir = path.dirname(sourceFiles[0].path);
            defaultFolder = path.join(firstFileDir, 'optimized');
        } else {
            const documentsPath = app.getPath('documents');
            defaultFolder = path.join(documentsPath, 'Image Optimizer', 'Output');
        }

        return { success: true, folder: defaultFolder };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('browse-for-output-folder', async (event, options = {}) => {
    try {
        const dialogOptions = {
            properties: ['openDirectory', 'createDirectory'],
            title: options.title || 'Select Output Folder',
            buttonLabel: options.buttonLabel || 'Select Folder'
        };

        if (options.defaultPath) {
            dialogOptions.defaultPath = options.defaultPath;
        }

        const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, dialogOptions);

        if (canceled) {
            return { success: false, canceled: true };
        }

        return { success: true, folder: filePaths[0] };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

/**
 * Writes a file to the filesystem
 * @param {string} filePath - Path where to write the file
 * @param {Uint8Array} data - File data as Uint8Array
 * @returns {Promise<Object>} Success status
 */
ipcMain.handle('write-file', async (event, filePath, data) => {
    try {
        await fs.writeFile(filePath, Buffer.from(data));
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

/**
 * Copy a file from source to destination
 * @param {string} sourcePath - Source file path
 * @param {string} destPath - Destination file path
 * @returns {Object} Result object with success status
 */
ipcMain.handle('copy-file', async (event, sourcePath, destPath) => {
    try {
        const destDir = path.dirname(destPath);
        await fs.mkdir(destDir, { recursive: true });
        
        await fs.copyFile(sourcePath, destPath);
        
        return { success: true, path: destPath };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

/**
 * Scan folder for non-image files
 * @param {string} folderPath - Path to scan
 * @param {boolean} includeSubdirectories - Whether to scan subdirectories
 * @returns {Array} List of non-image files
 */
ipcMain.handle('scan-non-image-files', async (event, folderPath, includeSubdirectories = false) => {
    try {
        const files = await scanFolderForNonImages(folderPath, includeSubdirectories);
        
        return {
            success: true,
            files
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('validate-output-folder', async (event, folderPath) => {
    try {
        if (!folderPath) {
            return { success: false, error: 'No folder path provided' };
        }

        const stats = await fs.stat(folderPath);

        if (!stats.isDirectory()) {
            return { success: false, error: 'Path is not a directory' };
        }

        try {
            await fs.access(folderPath, fsSync.constants.W_OK);
        } catch (error) {
            return { success: false, error: 'Directory is not writable' };
        }

        return {
            success: true,
            folder: folderPath,
            isDirectory: true,
            isWritable: true,
            size: stats.size,
            modified: stats.mtime
        };
    } catch (error) {
        if (error.code === 'ENOENT') {
            return { success: false, error: 'Directory does not exist', canCreate: true };
        }
        return { success: false, error: error.message };
    }
});

ipcMain.handle('create-output-directory', async (event, outputPath) => {
    try {
        await fs.mkdir(outputPath, { recursive: true });

        const stats = await fs.stat(outputPath);
        if (stats.isDirectory()) {
            return { success: true, path: outputPath };
        } else {
            return { success: false, error: 'Path exists but is not a directory' };
        }
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('select-watermark', async () => {
    try {
        const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, {
            properties: ['openFile'],
            filters: [
                { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp', 'svg'] },
                { name: 'PNG (Recommended)', extensions: ['png'] },
                { name: 'JPEG', extensions: ['jpg', 'jpeg'] },
                { name: 'WebP', extensions: ['webp'] },
                { name: 'SVG', extensions: ['svg'] },
                { name: 'All Files', extensions: ['*'] }
            ],
            title: 'Select Watermark Image'
        });

        if (canceled) {
            return { success: false, canceled: true };
        }

        const watermarkPath = filePaths[0];
        try {
            const stats = await fs.stat(watermarkPath);
            return {
                success: true,
                path: watermarkPath,
                name: path.basename(watermarkPath),
                size: stats.size,
                extension: path.extname(watermarkPath).toLowerCase()
            };
        } catch (error) {
            return { success: false, error: 'Unable to access watermark file' };
        }
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('check-path-exists', async (event, filePath) => {
    try {
        await fs.access(filePath);
        const stats = await fs.stat(filePath);
        return {
            exists: true,
            isDirectory: stats.isDirectory(),
            isFile: stats.isFile(),
            size: stats.size,
            modified: stats.mtime
        };
    } catch (error) {
        return { exists: false };
    }
});

ipcMain.handle('get-file-stats', async (event, filePath) => {
    try {
        const stats = await fs.stat(filePath);
        return {
            success: true,
            stats: {
                size: stats.size,
                modified: stats.mtime,
                created: stats.birthtime,
                isDirectory: stats.isDirectory(),
                isFile: stats.isFile(),
                permissions: stats.mode
            }
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('open-folder', async (event, folderPath) => {
    try {
        const result = await shell.openPath(folderPath);
        if (result) {
            return { success: false, error: result };
        }
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('show-item-in-folder', async (event, filePath) => {
    try {
        shell.showItemInFolder(filePath);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('get-system-language', async () => {
    try {
        const locale = app.getLocale();
        const language = locale.substring(0, 2);

        const supportedLanguages = ['en', 'de'];
        const detectedLanguage = supportedLanguages.includes(language) ? language : 'en';

        return {
            success: true,
            language: detectedLanguage,
            locale: locale,
            systemLanguages: app.getPreferredSystemLanguages()
        };
    } catch (error) {
        return { success: false, error: error.message, language: 'en' };
    }
});

ipcMain.handle('get-system-info', async () => {
    try {
        return {
            success: true,
            platform: process.platform,
            arch: process.arch,
            nodeVersion: process.version,
            electronVersion: process.versions.electron,
            chromeVersion: process.versions.chrome,
            totalMemory: os.totalmem(),
            freeMemory: os.freemem(),
            cpus: os.cpus().length,
            cpuModel: os.cpus()[0]?.model || 'Unknown',
            homeDir: os.homedir(),
            tempDir: os.tmpdir(),
            username: os.userInfo().username,
            hostname: os.hostname()
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('save-settings', async (event, settings, filePath = null) => {
    try {
        let savePath = filePath;

        if (!savePath) {
            const { filePath: selectedPath, canceled } = await dialog.showSaveDialog(mainWindow, {
                title: 'Save Settings',
                defaultPath: 'imageoptimizer-settings.json',
                filters: [
                    { name: 'JSON Files', extensions: ['json'] },
                    { name: 'All Files', extensions: ['*'] }
                ]
            });

            if (canceled) {
                return { success: false, canceled: true };
            }

            savePath = selectedPath;
        }

        const settingsData = {
            version: app.getVersion(),
            timestamp: new Date().toISOString(),
            settings: settings
        };

        await fs.writeFile(savePath, JSON.stringify(settingsData, null, 2), 'utf8');
        return { success: true, path: savePath };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('load-settings', async (event, filePath = null) => {
    try {
        let loadPath = filePath;

        if (!loadPath) {
            const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, {
                title: 'Load Settings',
                filters: [
                    { name: 'JSON Files', extensions: ['json'] },
                    { name: 'All Files', extensions: ['*'] }
                ],
                properties: ['openFile']
            });

            if (canceled) {
                return { success: false, canceled: true };
            }

            loadPath = filePaths[0];
        }

        const data = await fs.readFile(loadPath, 'utf8');
        const settingsData = JSON.parse(data);

        const settings = settingsData.settings || settingsData;

        return {
            success: true,
            settings,
            path: loadPath,
            version: settingsData.version,
            timestamp: settingsData.timestamp
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('show-error-dialog', async (event, title, message, detail = null) => {
    try {
        const options = {
            type: 'error',
            title: title || 'Error',
            message: message || 'An unknown error occurred',
            buttons: ['OK']
        };

        if (detail) {
            options.detail = detail;
        }

        await dialog.showMessageBox(mainWindow, options);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('show-info-dialog', async (event, title, message, detail = null) => {
    try {
        const options = {
            type: 'info',
            title: title || 'Information',
            message: message || '',
            buttons: ['OK']
        };

        if (detail) {
            options.detail = detail;
        }

        await dialog.showMessageBox(mainWindow, options);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('show-warning-dialog', async (event, title, message, buttons = ['Continue', 'Cancel']) => {
    try {
        const result = await dialog.showMessageBox(mainWindow, {
            type: 'warning',
            title: title || 'Warning',
            message: message || '',
            buttons: buttons,
            defaultId: 0,
            cancelId: buttons.length - 1
        });

        return {
            success: true,
            response: result.response,
            canceled: result.response === buttons.length - 1,
            buttonClicked: buttons[result.response]
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('show-question-dialog', async (event, title, message, buttons = ['Yes', 'No']) => {
    try {
        const result = await dialog.showMessageBox(mainWindow, {
            type: 'question',
            title: title || 'Question',
            message: message || '',
            buttons: buttons,
            defaultId: 0,
            cancelId: buttons.length - 1
        });

        return {
            success: true,
            response: result.response,
            buttonIndex: result.response,
            buttonClicked: buttons[result.response],
            canceled: result.response === buttons.length - 1
        };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('get-app-version', async () => {
    return {
        success: true,
        version: app.getVersion(),
        name: app.getName()
    };
});

/**
 * Helper function to convert position string to Sharp gravity
 * @param {string} position - Position string (e.g., 'bottom-right')
 * @returns {string} Sharp gravity string
 */
function positionToGravity(position) {
    const positionMap = {
        'top-left': 'northwest',
        'top-right': 'northeast', 
        'bottom-left': 'southwest',
        'bottom-right': 'southeast',
        'center': 'center'
    };
    return positionMap[position] || 'southeast';
}

/**
 * Remove selective EXIF data using exiftool-vendored
 * @param {Buffer} imageBuffer - Image buffer
 * @param {Object} config - EXIF removal configuration
 * @returns {Promise<Buffer>} Processed image buffer
 */
async function removeSelectiveExif(imageBuffer, config) {
    if (!exiftool) {
        throw new Error('ExifTool not available');
    }

    try {
        const tempDir = os.tmpdir();
        const tempInputPath = path.join(tempDir, `exif_input_${Date.now()}.jpg`);
        const tempOutputPath = path.join(tempDir, `exif_output_${Date.now()}.jpg`);

        await fs.writeFile(tempInputPath, imageBuffer);

        const tagsToRemove = {};

        if (config.removeLocation) {
            tagsToRemove['GPS:GPSLatitude'] = null;
            tagsToRemove['GPS:GPSLongitude'] = null;
            tagsToRemove['GPS:GPSLatitudeRef'] = null;
            tagsToRemove['GPS:GPSLongitudeRef'] = null;
            tagsToRemove['GPS:GPSAltitude'] = null;
            tagsToRemove['GPS:GPSAltitudeRef'] = null;
            tagsToRemove['GPS:GPSTimestamp'] = null;
            tagsToRemove['GPS:GPSDateStamp'] = null;
        }

        if (config.removeCamera) {
            tagsToRemove['EXIF:Make'] = null;
            tagsToRemove['EXIF:Model'] = null;
            tagsToRemove['EXIF:LensInfo'] = null;
            tagsToRemove['EXIF:LensModel'] = null;
            tagsToRemove['EXIF:SerialNumber'] = null;
            tagsToRemove['EXIF:InternalSerialNumber'] = null;
        }

        if (config.removePersonal) {
            tagsToRemove['EXIF:Artist'] = null;
            tagsToRemove['EXIF:Copyright'] = null;
            tagsToRemove['EXIF:ImageDescription'] = null;
            tagsToRemove['EXIF:UserComment'] = null;
            tagsToRemove['XMP:Creator'] = null;
            tagsToRemove['XMP:Rights'] = null;
            tagsToRemove['IPTC:By-line'] = null;
            tagsToRemove['IPTC:CopyrightNotice'] = null;
        }

        if (config.removeSoftware) {
            tagsToRemove['EXIF:Software'] = null;
            tagsToRemove['EXIF:ProcessingSoftware'] = null;
            tagsToRemove['XMP:CreatorTool'] = null;
        }

        if (config.customRemove && config.customRemove.length > 0) {
            config.customRemove.forEach(tag => {
                if (tag.trim()) {
                    if (!tag.includes(':')) {
                        tagsToRemove[`EXIF:${tag.trim()}`] = null;
                    } else {
                        tagsToRemove[tag.trim()] = null;
                    }
                }
            });
        }

        await exiftool.write(tempInputPath, tagsToRemove, ['-o', tempOutputPath]);

        const processedBuffer = await fs.readFile(tempOutputPath);

        try {
            await fs.unlink(tempInputPath);
            await fs.unlink(tempOutputPath);
        } catch (cleanupError) {
        }

        return processedBuffer;

    } catch (error) {
        throw error;
    }
}

/**
 * Processes an image file with Sharp in the main process
 * @param {Object} event - IPC event object
 * @param {Object} fileData - File data including buffer, settings, and processing chain
 * @param {Buffer|Uint8Array} fileData.buffer - Image buffer to process
 * @param {Object} fileData.settings - Processing settings
 * @param {Object} [fileData.featureState] - Feature state configuration
 * @param {Object} [fileData.processingChain] - Processing chain configuration
 * @param {Array} [fileData.processingChain.steps] - Ordered processing steps
 * @param {Map} [fileData.processingChain.stepConfigs] - Step configurations
 * @returns {Promise<Object>} Processed image result with buffer and metadata
 */
ipcMain.handle('process-image-sharp', async (event, fileData) => {
    try {
        if (!sharp) {
            throw new Error('Sharp library is not available. Please ensure the sharp package is properly installed.');
        }
        
        const { buffer, settings, featureState, processingChain } = fileData;
        
        let image = sharp(buffer);
        let metadata = await image.metadata();
        
        if (settings.preserveExif) {
            image = image.withMetadata();
        }
        
        if (processingChain && processingChain.steps && processingChain.steps.length > 0) {
            for (const step of processingChain.steps) {
                const config = step.config;
                
                switch (step.type) {
                    case 'resize':
                        if (config.width && config.height) {
                            let fitOption, resizeOptions = { position: 'center' };
                            
                            switch (config.mode) {
                                case 'fill':
                                    fitOption = 'cover';
                                    break;
                                case 'stretch':
                                    fitOption = 'fill';
                                    break;
                                case 'contain':
                                    fitOption = 'contain';
                                    if (config.backgroundColor) {
                                        resizeOptions.background = config.backgroundColor;
                                    }
                                    break;
                                case 'fit':
                                default:
                                    fitOption = 'inside';
                                    break;
                            }
                            
                            image = image.resize(config.width, config.height, {
                                fit: fitOption,
                                ...resizeOptions
                            });
                        }
                        break;
                        
                    case 'brightness':
                        if (config.value !== undefined && config.value !== 0) {
                            image = image.modulate({
                                brightness: 1 + (config.value / 100)
                            });
                        }
                        break;
                        
                    case 'contrast':
                        if (config.value !== undefined && config.value !== 0) {
                            const contrastValue = config.value / 100;
                            image = image.linear(1 + Math.abs(contrastValue), contrastValue < 0 ? -contrastValue * 128 : 0);
                        }
                        break;
                        
                    case 'saturation':
                        if (config.value !== undefined && config.value !== 0) {
                            image = image.modulate({
                                saturation: 1 + (config.value / 100)
                            });
                        }
                        break;
                        
                    case 'filters':
                        if (config.type && config.type !== 'none') {
                            const filterStrength = config.strength || 50;
                            
                            switch (config.type) {
                                case 'blur':
                                    image = image.blur(Math.max(0.3, filterStrength / 50));
                                    break;
                                case 'sharpen':
                                    image = image.sharpen({ 
                                        sigma: Math.max(0.5, filterStrength / 25),
                                        m1: 1,
                                        m2: 2
                                    });
                                    break;
                                case 'grayscale':
                                    image = image.greyscale();
                                    break;
                                case 'sepia':
                                    image = image.modulate({
                                        saturation: 0.5,
                                        brightness: 1.1
                                    }).tint({ r: 255, g: 240, b: 196 });
                                    break;
                                case 'vintage':
                                    image = image.modulate({
                                        saturation: 0.8,
                                        brightness: 1.05,
                                        hue: 10
                                    }).linear(0.9, 20);
                                    break;
                                case 'noir':
                                    image = image.greyscale().linear(1.2, -10);
                                    break;
                                case 'warm':
                                    image = image.modulate({
                                        saturation: 1.1,
                                        brightness: 1.05
                                    }).tint({ r: 255, g: 250, b: 240 });
                                    break;
                                case 'cool':
                                    image = image.modulate({
                                        saturation: 1.05,
                                        brightness: 0.98
                                    }).tint({ r: 240, g: 248, b: 255 });
                                    break;
                            }
                        }
                        break;
                        
                    case 'watermark':
                        if (config.type === 'text' && config.text) {
                            const currentMetadata = await image.metadata();
                            
                            const svgText = generateEnhancedTextWatermark(config, currentMetadata.width, currentMetadata.height);
                            
                            const textWatermark = sharp(Buffer.from(svgText));
                            const watermarkBuffer = await textWatermark.png().toBuffer();
                            const watermarkMeta = await sharp(watermarkBuffer).metadata();
                            
                            const position = calculateWatermarkPosition(
                                currentMetadata.width, 
                                currentMetadata.height, 
                                watermarkMeta.width, 
                                watermarkMeta.height, 
                                config.position
                            );
                            
                            image = image.composite([{
                                input: watermarkBuffer,
                                left: position.left,
                                top: position.top,
                                blend: 'over'
                            }]);
                        } else if (config.type === 'image' && config.imageData) {
                            try {
                                const currentMetadata = await image.metadata();
                                const base64Data = config.imageData.replace(/^data:image\/[a-z]+;base64,/, '');
                                const watermarkBuffer = Buffer.from(base64Data, 'base64');
                                
                                const maxWatermarkWidth = Math.floor(currentMetadata.width * 0.25);
                                const maxWatermarkHeight = Math.floor(currentMetadata.height * 0.25);
                                
                                const watermark = sharp(watermarkBuffer)
                                    .resize(maxWatermarkWidth, maxWatermarkHeight, {
                                        fit: 'inside',
                                        withoutEnlargement: true
                                    });
                                
                                const watermarkMeta = await watermark.metadata();
                                if (watermarkMeta.width <= currentMetadata.width && watermarkMeta.height <= currentMetadata.height) {
                                    const finalWatermarkBuffer = await watermark.png().toBuffer();
                                    
                                    const finalWatermarkMeta = await sharp(finalWatermarkBuffer).metadata();
                                    
                                    const position = calculateWatermarkPosition(
                                        currentMetadata.width, 
                                        currentMetadata.height, 
                                        finalWatermarkMeta.width, 
                                        finalWatermarkMeta.height, 
                                        config.position
                                    );
                                    
                                    image = image.composite([{
                                        input: finalWatermarkBuffer,
                                        left: position.left,
                                        top: position.top,
                                        blend: 'over'
                                    }]);
                                }
                            } catch (watermarkError) {
                            }
                        }
                        break;
                        
                    case 'ai-upscale':
                        try {
                            const scale = config.scale || 2;
                            const currentMetadata = await image.metadata();
                            
                            const inputBuffer = await image.png().toBuffer();
                            
                            const Upscaler = require('upscaler/node');
                            let model;
                            
                            if (scale >= 4) {
                                model = require('@upscalerjs/esrgan-slim/4x');
                            } else {
                                model = require('@upscalerjs/esrgan-slim/2x');
                            }
                            
                            const upscaler = new Upscaler({
                                model: model,
                            });
                            
                            const upscaledBuffer = await upscaler.upscale(inputBuffer, {
                                output: 'base64'
                            });
                            
                            const imageBuffer = Buffer.from(upscaledBuffer.split(',')[1], 'base64');
                            image = sharp(imageBuffer);
                            
                        } catch (aiError) {
                            const scale = config.scale || 2;
                            const currentMetadata = await image.metadata();
                            image = image.resize(
                                currentMetadata.width * scale, 
                                currentMetadata.height * scale, 
                                {
                                    kernel: 'lanczos3',
                                    fit: 'fill'
                                }
                            );
                        }
                        break;
                        
                    case 'format':
                        break;
                        
                    case 'quality':
                        break;
                        
                    case 'crop':
                        if (config.mode === 'preset') {
                            const currentMetadata = await image.metadata();
                            let cropOptions = {};
                            
                            switch (config.preset) {
                                case 'square':
                                    const minDimension = Math.min(currentMetadata.width, currentMetadata.height);
                                    cropOptions = { width: minDimension, height: minDimension };
                                    break;
                                case 'landscape':
                                    const landscapeHeight = Math.floor(currentMetadata.width * 9 / 16);
                                    if (landscapeHeight <= currentMetadata.height) {
                                        cropOptions = { width: currentMetadata.width, height: landscapeHeight };
                                    } else {
                                        const landscapeWidth = Math.floor(currentMetadata.height * 16 / 9);
                                        cropOptions = { width: landscapeWidth, height: currentMetadata.height };
                                    }
                                    break;
                                case 'portrait':
                                    const portraitWidth = Math.floor(currentMetadata.height * 9 / 16);
                                    if (portraitWidth <= currentMetadata.width) {
                                        cropOptions = { width: portraitWidth, height: currentMetadata.height };
                                    } else {
                                        const portraitHeight = Math.floor(currentMetadata.width * 16 / 9);
                                        cropOptions = { width: currentMetadata.width, height: portraitHeight };
                                    }
                                    break;
                                case 'social':
                                    const socialHeight = Math.floor(currentMetadata.width * 5 / 4);
                                    if (socialHeight <= currentMetadata.height) {
                                        cropOptions = { width: currentMetadata.width, height: socialHeight };
                                    } else {
                                        const socialWidth = Math.floor(currentMetadata.height * 4 / 5);
                                        cropOptions = { width: socialWidth, height: currentMetadata.height };
                                    }
                                    break;
                                case 'classic':
                                    const classicHeight = Math.floor(currentMetadata.width * 3 / 4);
                                    if (classicHeight <= currentMetadata.height) {
                                        cropOptions = { width: currentMetadata.width, height: classicHeight };
                                    } else {
                                        const classicWidth = Math.floor(currentMetadata.height * 4 / 3);
                                        cropOptions = { width: classicWidth, height: currentMetadata.height };
                                    }
                                    break;
                            }
                            
                            if (config.centerCrop) {
                                image = image.resize(cropOptions.width, cropOptions.height, {
                                    fit: 'cover',
                                    position: 'center'
                                });
                            } else {
                                image = image.extract({
                                    left: Math.max(0, Math.floor((currentMetadata.width - cropOptions.width) / 2)),
                                    top: Math.max(0, Math.floor((currentMetadata.height - cropOptions.height) / 2)),
                                    width: cropOptions.width,
                                    height: cropOptions.height
                                });
                            }
                        } else if (config.mode === 'custom' && config.width && config.height) {
                            const currentMetadata = await image.metadata();
                            const cropX = Math.max(0, Math.min(config.x || 0, currentMetadata.width - config.width));
                            const cropY = Math.max(0, Math.min(config.y || 0, currentMetadata.height - config.height));
                            const cropWidth = Math.min(config.width, currentMetadata.width - cropX);
                            const cropHeight = Math.min(config.height, currentMetadata.height - cropY);
                            
                            image = image.extract({
                                left: cropX,
                                top: cropY,
                                width: cropWidth,
                                height: cropHeight
                            });
                        }
                        break;
                        
                    case 'rotate':
                        if (config.rotation !== 0) {
                            image = image.rotate(config.rotation);
                        }
                        if (config.flipHorizontal) {
                            image = image.flop();
                        }
                        if (config.flipVertical) {
                            image = image.flip();
                        }
                        break;
                        
                    case 'rename':
                        break;
                        
                    case 'exif':
                        if (!config.preserve) {
                            image = image.withMetadata(false);
                        } else {
                            const hasSelectiveRemoval = config.removeLocation || config.removeCamera || 
                                                      config.removePersonal || config.removeSoftware ||
                                                      (config.customRemove && config.customRemove.length > 0);
                            
                            if (hasSelectiveRemoval) {
                                try {
                                    const tempBuffer = await image.toBuffer();
                                    const processedBuffer = await removeSelectiveExif(tempBuffer, config);
                                    image = sharp(processedBuffer);
                                } catch (exifError) {
                                    image = image.withMetadata();
                                }
                            } else {
                                image = image.withMetadata();
                            }
                        }
                        break;
                }
                
                metadata = await image.metadata();
            }
        }
        
        const formatStep = processingChain?.steps?.find(step => step.type === 'format');
        const qualityStep = processingChain?.steps?.find(step => step.type === 'quality');
        
        let quality = 90;
        let format = metadata.format || 'jpeg';
        
        if (processingChain && (formatStep || qualityStep)) {
            if (qualityStep) {
                quality = qualityStep.config.quality || 90;
            }
            if (formatStep) {
                format = formatStep.config.outputFormat || format;
                quality = formatStep.config.quality || quality;
            }
        } else if (!processingChain) {
            if (format === 'jpeg') {
                quality = 95;
            }
        }
        
        const options = {};
        if (format === 'jpeg') {
            options.quality = quality;
        } else if (format === 'png') {
            options.compressionLevel = Math.floor((100 - quality) / 10);
        } else if (format === 'webp') {
            options.quality = quality;
        }
        
        const processedBuffer = await image.toFormat(format, options).toBuffer();
        const processedMetadata = await sharp(processedBuffer).metadata();
        
        let suggestedFilename = null;
        const renameStep = processingChain?.steps?.find(step => step.type === 'rename');
        if (renameStep && renameStep.config) {
            const counter = fileData.counter || 1;
            const originalPath = fileData.originalPath || 'image.jpg';
            suggestedFilename = generateRenamedFilename(originalPath, renameStep.config, counter);
        }
        
        return {
            success: true,
            buffer: processedBuffer,
            metadata: processedMetadata,
            originalMetadata: metadata,
            format: format,
            suggestedFilename: suggestedFilename
        };
        
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
});

/**
 * Combines multiple images into a single image
 * @param {Object} combineData - Configuration and file data for combining
 * @returns {Promise<Object>} Combined image buffer and metadata
 */
/**
 * Combine multiple images into a single image
 * @param {Object} event - IPC event object
 * @param {Object} combineData - Combine configuration and image files
 * @returns {Promise<Object>} Combined image result
 */
ipcMain.handle('combine-images', async (event, combineData) => {
    try {
        if (!sharp) {
            throw new Error('Sharp library is not available. Please ensure the sharp package is properly installed.');
        }

        const { files, settings } = combineData;
        const { alignment, spacing, maxWidth, maxHeight, backgroundColor, format, quality } = settings;
        
        if (files.length === 0) {
            throw new Error('No images to combine');
        }

        const images = [];
        for (const fileData of files) {
            try {
                let buffer = fileData.buffer;
                if (!buffer) {
                    throw new Error('No buffer provided for file');
                }
                
                if (!Buffer.isBuffer(buffer)) {
                    if (buffer instanceof ArrayBuffer) {
                        buffer = Buffer.from(buffer);
                    } else if (buffer.buffer instanceof ArrayBuffer) {
                        buffer = Buffer.from(buffer.buffer, buffer.byteOffset, buffer.byteLength);
                    } else {
                        buffer = Buffer.from(buffer);
                    }
                }
                
                const header = buffer.slice(0, 4);
                if (header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46) {
                    throw new Error('PDF files must be extracted to image pages before combining.');
                }
                
                const image = sharp(buffer);
                const metadata = await image.metadata();
                
                if (!metadata.width || !metadata.height) {
                    throw new Error(`Invalid image metadata for file`);
                }
                
                images.push({
                    image,
                    width: metadata.width,
                    height: metadata.height,
                    metadata
                });
            } catch (error) {
                throw new Error(`Failed to process image: ${error.message}`);
            }
        }

        const isVertical = alignment === 'vertical';
        let totalWidth = 0;
        let totalHeight = 0;

        for (const img of images) {
            if (isVertical) {
                totalWidth = Math.max(totalWidth, img.width);
                totalHeight += img.height;
            } else {
                totalWidth += img.width;
                totalHeight = Math.max(totalHeight, img.height);
            }
        }

        if (isVertical) {
            totalHeight += spacing * (images.length - 1);
        } else {
            totalWidth += spacing * (images.length - 1);
        }

        const scale = Math.min(maxWidth / totalWidth, maxHeight / totalHeight, 1);
        if (scale < 1) {
            totalWidth = Math.floor(totalWidth * scale);
            totalHeight = Math.floor(totalHeight * scale);

            for (const img of images) {
                img.width = Math.floor(img.width * scale);
                img.height = Math.floor(img.height * scale);
                img.image = img.image.resize(img.width, img.height);
            }
        }

        const canvas = sharp({
            create: {
                width: totalWidth,
                height: totalHeight,
                channels: 4,
                background: backgroundColor
            }
        });

        const composite = [];
        let currentX = 0;
        let currentY = 0;

        for (const img of images) {
            if (isVertical) {
                const x = Math.floor((totalWidth - img.width) / 2);
                composite.push({
                    input: await img.image.toBuffer(),
                    left: x,
                    top: currentY
                });
                currentY += img.height + spacing;
            } else {
                const y = Math.floor((totalHeight - img.height) / 2);
                composite.push({
                    input: await img.image.toBuffer(),
                    left: currentX,
                    top: y
                });
                currentX += img.width + spacing;
            }
        }

        let result = canvas.composite(composite);

        const options = {};
        if (format === 'jpg' || format === 'jpeg') {
            options.quality = quality;
        } else if (format === 'png') {
            options.compressionLevel = Math.floor((100 - quality) / 10);
        } else if (format === 'webp') {
            options.quality = quality;
        }

        const combinedBuffer = await result.toFormat(format, options).toBuffer();
        const combinedMetadata = await sharp(combinedBuffer).metadata();

        return {
            success: true,
            buffer: combinedBuffer,
            metadata: combinedMetadata,
            format: format
        };

    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
});

/**
 * Extracts pages from a PDF file as image buffers
 * @param {Object} pdfData - PDF file data and options
 * @returns {Promise<Object>} Array of extracted image buffers
 */
/**
 * Extract pages from PDF file as images
 * @param {Object} event - IPC event object
 * @param {Object} pdfData - PDF file data and extraction options
 * @returns {Promise<Object>} Extracted images
 */
ipcMain.handle('extract-pdf-pages', async (event, pdfData) => {
    try {
        if (!pdfPoppler) {
            throw new Error('PDF-Poppler library is not available. Please ensure the pdf-poppler package is properly installed.');
        }
        
        if (!sharp) {
            throw new Error('Sharp library is not available. Please ensure the sharp package is properly installed.');
        }

        const { filePath } = pdfData;
        
        if (!filePath) {
            throw new Error('PDF file path is required for extraction');
        }

        const tempDir = path.join(os.tmpdir(), `pdf_extract_${Date.now()}`);
        await fs.mkdir(tempDir, { recursive: true });

        try {
            const options = {
                format: 'png',
                out_dir: tempDir,
                out_prefix: 'page',
                page: null
            };

            await pdfPoppler.convert(filePath, options);

            const tempFiles = await fs.readdir(tempDir);
            const pngFiles = tempFiles.filter(file => file.endsWith('.png')).sort();

            const images = [];
            for (const fileName of pngFiles) {
                const imagePath = path.join(tempDir, fileName);
                try {
                    let image = sharp(imagePath);
                    const metadata = await image.metadata();
                    
                    if (metadata.space === 'cmyk') {
                        image = image.toColourspace('srgb');
                    }
                    
                    image = image.png();
                    
                    const buffer = await image.toBuffer();
                    
                    const finalMetadata = await sharp(buffer).metadata();
                    if (!finalMetadata.width || !finalMetadata.height) {
                        throw new Error(`Invalid extracted image dimensions for ${fileName}`);
                    }
                    
                    const validatedBuffer = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
                    
                    images.push({
                        buffer: validatedBuffer,
                        metadata: finalMetadata,
                        name: fileName,
                        width: finalMetadata.width,
                        height: finalMetadata.height
                    });
                } catch (imageError) {
                }
                
                try {
                    await fs.unlink(imagePath);
                } catch (unlinkError) {
                }
            }

            try {
                await fs.rmdir(tempDir);
            } catch (rmdirError) {
            }

            return {
                success: true,
                images: images
            };

        } catch (conversionError) {
            try {
                await fs.rmdir(tempDir, { recursive: true });
            } catch (cleanupError) {
            }
            throw conversionError;
        }

    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
});

ipcMain.handle('cancel-processing', async () => {
    try {
        if (mainWindow) {
            mainWindow.webContents.send('processing-cancelled');
        }
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

/**
 * Writes data to a temporary file
 * @param {string} fileName - Name of the temporary file
 * @param {Uint8Array} data - File data
 * @returns {Promise<Object>} File path and success status
 */
ipcMain.handle('write-temp-file', async (event, fileName, data) => {
    try {
        const tempDir = os.tmpdir();
        const filePath = path.join(tempDir, fileName);
        await fs.writeFile(filePath, Buffer.from(data));
        return { success: true, filePath: filePath };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

/**
 * Deletes a file
 * @param {string} filePath - Path to the file to delete
 * @returns {Promise<Object>} Success status
 */
ipcMain.handle('delete-file', async (event, filePath) => {
    try {
        await fs.unlink(filePath);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

/**
 * Opens developer tools
 * @returns {Promise<Object>} Success status
 */
ipcMain.handle('open-dev-tools', async () => {
    try {
        if (mainWindow) {
            mainWindow.webContents.openDevTools();
        }
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

/**
 * Checks if a file is a supported image format
 * @param {string} filePath - Path to the file
 * @returns {boolean} True if file is an image
 */
function isImageFile(filePath) {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.tiff', '.tif', '.gif', '.avif', '.svg'];
    const ext = path.extname(filePath).toLowerCase();
    return imageExtensions.includes(ext);
}

/**
 * Checks if a file is a PDF
 * @param {string} filePath - Path to the file
 * @returns {boolean} True if file is a PDF
 */
function isPDFFile(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    return ext === '.pdf';
}

/**
 * Checks if a file is supported by the application
 * @param {string} filePath - Path to the file
 * @returns {boolean} True if file is supported
 */
function isSupportedFile(filePath) {
    return isImageFile(filePath) || isPDFFile(filePath);
}

/**
 * Recursively scans a folder for image files
 * @param {string} folderPath - Path to scan
 * @param {boolean} includeSubdirectories - Whether to scan subdirectories
 * @param {number} currentDepth - Current recursion depth
 * @param {number} maxDepth - Maximum recursion depth
 * @returns {Promise<Array>} Array of found image files
 */
async function scanFolderForImages(folderPath, includeSubdirectories = false, currentDepth = 0, maxDepth = 10) {
    const files = [];

    try {
        if (currentDepth > maxDepth) {
            return files;
        }

        const entries = await fs.readdir(folderPath, { withFileTypes: true });

        for (const entry of entries) {
            const fullPath = path.join(folderPath, entry.name);

            if (entry.isFile() && isImageFile(entry.name)) {
                try {
                    const stats = await fs.stat(fullPath);
                    const fileInfo = {
                        path: fullPath,
                        name: entry.name,
                        size: stats.size,
                        extension: path.extname(entry.name).toLowerCase(),
                        directory: folderPath,
                        isImage: true,
                        relativePath: path.relative(folderPath, fullPath),
                        modified: stats.mtime,
                        created: stats.birthtime
                    };
                    files.push(fileInfo);
                } catch (error) {
                }
            } else if (entry.isDirectory() && includeSubdirectories) {
                try {
                    const subFiles = await scanFolderForImages(fullPath, true, currentDepth + 1, maxDepth);
                    files.push(...subFiles);
                } catch (error) {
                }
            }
        }
    } catch (error) {
    }

    return files;
}

/**
 * Scan folder for non-image files
 * @param {string} folderPath - Path to scan
 * @param {boolean} includeSubdirectories - Whether to scan subdirectories
 * @param {number} currentDepth - Current recursion depth
 * @param {number} maxDepth - Maximum recursion depth
 * @returns {Promise<Array>} Array of found non-image files
 */
async function scanFolderForNonImages(folderPath, includeSubdirectories = false, currentDepth = 0, maxDepth = 10) {
    const files = [];

    try {
        if (currentDepth > maxDepth) {
            return files;
        }

        const entries = await fs.readdir(folderPath, { withFileTypes: true });

        for (const entry of entries) {
            const fullPath = path.join(folderPath, entry.name);

            if (entry.isFile() && !isImageFile(entry.name)) {
                if (entry.name.startsWith('.') || 
                    entry.name.toLowerCase() === 'thumbs.db' ||
                    entry.name.toLowerCase() === 'desktop.ini' ||
                    entry.name.toLowerCase() === '.ds_store') {
                    continue;
                }

                try {
                    const stats = await fs.stat(fullPath);
                    const fileInfo = {
                        path: fullPath,
                        name: entry.name,
                        size: stats.size,
                        extension: path.extname(entry.name).toLowerCase(),
                        directory: folderPath,
                        isImage: false,
                        relativePath: path.relative(folderPath, fullPath),
                        modified: stats.mtime,
                        created: stats.birthtime
                    };
                    files.push(fileInfo);
                } catch (error) {
                }
            } else if (entry.isDirectory() && includeSubdirectories) {
                try {
                    const subFiles = await scanFolderForNonImages(fullPath, true, currentDepth + 1, maxDepth);
                    files.push(...subFiles);
                } catch (error) {
                }
            }
        }
    } catch (error) {
    }

    return files;
}

process.on('uncaughtException', (error) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
        dialog.showErrorBox('Unexpected Error',
            `An unexpected error occurred: ${error.message}\n\nThe application will continue running, but you may want to restart it.`
        );
    }
});

process.on('unhandledRejection', (reason, promise) => {
});

app.enableSandbox = false;

app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createWindow();
    
    // Setup auto updater after window is ready
    if (mainWindow) {
        mainWindow.webContents.once('dom-ready', () => {
            setTimeout(() => {
                setupAutoUpdater();
            }, 2000); // Wait 2 seconds after DOM is ready
        });
    }

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', async () => {
    if (exiftool) {
        try {
            await exiftool.end();
        } catch (error) {
        }
    }
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', (event) => {
    if (updateDownloaded) {
        event.preventDefault();
        autoUpdater.quitAndInstall();
    }
});

app.on('web-contents-created', (event, contents) => {
    contents.on('new-window', (event, url) => {
        event.preventDefault();
        shell.openExternal(url);
    });

    contents.on('will-navigate', (event, navigationUrl) => {
        const parsedUrl = new URL(navigationUrl);

        if (parsedUrl.origin !== 'file://') {
            event.preventDefault();
            shell.openExternal(navigationUrl);
        }
    });

    contents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });
});

app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
    if (process.env.NODE_ENV === 'development' || process.argv.includes('--dev')) {
        event.preventDefault();
        callback(true);
    } else {
        callback(false);
    }
});

app.on('before-quit', (event) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.removeAllListeners('closed');
    }
});

app.setAboutPanelOptions({
    applicationName: 'Image Optimizer',
    applicationVersion: app.getVersion(),
    copyright: 'Copyright © 2025',
    credits: 'Built with Electron and Sharp.js'
});

if (process.env.NODE_ENV === 'production') {
    const gotTheLock = app.requestSingleInstanceLock();

    if (!gotTheLock) {
        app.quit();
    } else {
        app.on('second-instance', () => {
            if (mainWindow) {
                if (mainWindow.isMinimized()) mainWindow.restore();
                mainWindow.focus();
            }
        });
    }
}