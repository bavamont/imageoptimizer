let appState = {
    files: [],
    nonImageFiles: [],
    combinerFiles: [],
    processingChain: {
        steps: [],
        stepConfigs: new Map(),
        isEnabled: false
    },
    settings: {
        changeCompression: false,
        compressionQuality: 80,
        backgroundColor: '#ffffff',

        includeSubdirectories: true,
        copyNonImages: false,
        preserveStructure: true,

        enableBatchRename: false,
        namePattern: '',
        counterStart: 1,
        resetCounter: false,
        changeCase: false,
        letterCase: 'lowercase',

        changeFormat: false,
        outputFormat: 'jpg',
        changeQuality: false,
        imageQuality: 90,

        outputMode: 'source',
        customOutputFolder: '',
        createSubfolder: false,
        subfolderName: 'optimized',
        preserveStructure: false,
        enableBatchRename: false,
        namePattern: '',
        autoCheckUpdates: true,

        combinerAlignment: 'vertical',
        combinerSpacing: 10,
        combinerMaxWidth: 3000,
        combinerMaxHeight: 3000,
        combinerBackgroundColor: '#ffffff',
        combinerOutputFormat: 'jpg',
        combinerQuality: 90,
        combinerOutputMode: 'source',
        combinerCustomOutputFolder: '',

        preserveExif: false,
        recentFolders: []
    },
    outputFolder: '',
    combinerOutputFolder: '',
    processing: {
        isProcessing: false,
        currentFile: '',
        processed: 0,
        total: 0,
        errors: [],
        startTime: null,
        cancelled: false,
        stage: 'preparing'
    },
    combining: {
        isCombining: false,
        progress: 0,
        status: '',
        startTime: null,
        cancelled: false,
        stage: 'loading'
    },
    updateInfo: {
        checking: false,
        available: false,
        downloading: false,
        downloaded: false,
        error: null
    }
};

const elements = {
    navItems: document.querySelectorAll('.nav-item'),
    tabContents: document.querySelectorAll('.tab-content'),

    dropzone: document.getElementById('dropzone'),
    fileInput: document.getElementById('file-input'),
    fileInputFiles: document.getElementById('file-input-files'),
    fileList: document.getElementById('file-list'),
    fileListContainer: document.getElementById('file-list-container'),
    fileCount: document.getElementById('file-count'),
    totalSize: document.getElementById('total-size'),
    clearFilesBtn: document.getElementById('clear-files'),

    combinerDropzone: document.getElementById('combiner-dropzone'),
    combinerFileInput: document.getElementById('combiner-file-input'),
    combinerFileList: document.getElementById('combiner-file-list'),
    combinerFileListContainer: document.getElementById('combiner-file-list-container'),
    combinerFileCount: document.getElementById('combiner-file-count'),
    combinerTotalSize: document.getElementById('combiner-total-size'),
    combinerClearFilesBtn: document.getElementById('combiner-clear-files'),

    outputModeSource: document.getElementById('output-mode-source'),
    outputModeCustom: document.getElementById('output-mode-custom'),
    outputFolderSelection: document.getElementById('output-folder-selection'),
    outputFolderInput: document.getElementById('output-folder-input'),
    browseOutputFolderBtn: document.getElementById('browse-output-folder'),
    createSubfolder: document.getElementById('create-subfolder'),
    subfolderNameGroup: document.getElementById('subfolder-name-group'),
    subfolderName: document.getElementById('subfolder-name'),
    outputFolderPath: document.getElementById('output-folder-path'),

    combinerOutputModeSource: document.getElementById('combiner-output-mode-source'),
    combinerOutputModeCustom: document.getElementById('combiner-output-mode-custom'),
    combinerOutputFolderSelection: document.getElementById('combiner-output-folder-selection'),
    combinerOutputFolderInput: document.getElementById('combiner-output-folder-input'),
    combinerBrowseOutputFolderBtn: document.getElementById('combiner-browse-output-folder'),
    combinerOutputFolderPath: document.getElementById('combiner-output-folder-path'),

    processingControls: document.getElementById('processing-controls'),
    startProcessingBtn: document.getElementById('start-processing'),

    combinerProcessingControls: document.getElementById('combiner-processing-controls'),
    startCombiningBtn: document.getElementById('start-combining'),

    processingProgress: document.getElementById('processing-progress'),
    progressFill: document.getElementById('progress-fill'),
    progressText: document.getElementById('progress-text'),
    progressPercentage: document.getElementById('progress-percentage'),
    currentFile: document.getElementById('current-file'),
    processedCount: document.getElementById('processed-count'),
    remainingCount: document.getElementById('remaining-count'),
    errorCount: document.getElementById('error-count'),

    combinerProgress: document.getElementById('combiner-progress'),
    combinerProgressFill: document.getElementById('combiner-progress-fill'),
    combinerProgressText: document.getElementById('combiner-progress-text'),
    combinerProgressPercentage: document.getElementById('combiner-progress-percentage'),

    processingResults: document.getElementById('processing-results'),
    resultsSummary: document.getElementById('results-summary'),
    openOutputFolderBtn: document.getElementById('open-output-folder'),

    combinerResults: document.getElementById('combiner-results'),
    combinerResultsSummary: document.getElementById('combiner-results-summary'),
    combinerOpenOutputFolderBtn: document.getElementById('combiner-open-output-folder'),

    changeCompression: document.getElementById('change-compression'),
    compressionQuality: document.getElementById('compression-quality'),
    compressionValue: document.getElementById('compression-value'),
    backgroundColor: document.getElementById('background-color'),
    backgroundColorText: document.getElementById('background-color-text'),

    includeSubdirectories: document.getElementById('include-subdirectories'),
    copyNonImages: document.getElementById('copy-non-images'),
    preserveStructure: document.getElementById('preserve-structure'),

    enableBatchRename: document.getElementById('enable-batch-rename'),
    namePattern: document.getElementById('name-pattern'),
    counterStart: document.getElementById('counter-start'),
    resetCounter: document.getElementById('reset-counter'),
    changeCase: document.getElementById('change-case'),
    letterCase: document.getElementById('letter-case'),

    enableWatermark: document.getElementById('enable-watermark'),
    watermarkFile: document.getElementById('watermark-file'),
    selectWatermarkBtn: document.getElementById('select-watermark'),
    watermarkPosition: document.getElementById('watermark-position'),
    watermarkOpacity: document.getElementById('watermark-opacity'),
    opacityValue: document.getElementById('opacity-value'),
    watermarkSize: document.getElementById('watermark-size'),
    sizeValue: document.getElementById('size-value'),

    enableResize: document.getElementById('enable-resize'),
    resizeWidth: document.getElementById('resize-width'),
    resizeHeight: document.getElementById('resize-height'),
    resizeMode: document.getElementById('resize-mode'),
    maintainAspect: document.getElementById('maintain-aspect'),
    enlargeImages: document.getElementById('enlarge-images'),

    changeFormat: document.getElementById('change-format'),
    outputFormat: document.getElementById('output-format'),

    combinerVertical: document.getElementById('combiner-vertical'),
    combinerHorizontal: document.getElementById('combiner-horizontal'),
    combinerSpacing: document.getElementById('combiner-spacing'),
    combinerSpacingValue: document.getElementById('combiner-spacing-value'),
    combinerMaxWidth: document.getElementById('combiner-max-width'),
    combinerMaxHeight: document.getElementById('combiner-max-height'),
    combinerBackgroundColor: document.getElementById('combiner-background-color'),
    combinerBackgroundColorText: document.getElementById('combiner-background-color-text'),
    combinerOutputFormat: document.getElementById('combiner-output-format'),
    combinerQuality: document.getElementById('combiner-quality'),
    combinerQualityValue: document.getElementById('combiner-quality-value'),

    minimizeBtn: document.getElementById('minimize-btn'),
    maximizeBtn: document.getElementById('maximize-btn'),
    closeBtn: document.getElementById('close-btn'),

    languageSelector: document.getElementById('language-selector'),
    checkUpdatesBtn: document.getElementById('check-updates-btn'),
    manualCheckUpdatesBtn: document.getElementById('manual-check-updates'),
    autoCheckUpdates: document.getElementById('auto-check-updates'),
    currentVersion: document.getElementById('current-version'),
    updateStatus: document.getElementById('update-status'),

    updateModal: document.getElementById('update-modal'),
    modalCurrentVersion: document.getElementById('modal-current-version'),
    modalNewVersion: document.getElementById('modal-new-version'),
    releaseNotesContent: document.getElementById('release-notes-content'),
    downloadProgress: document.getElementById('download-progress'),
    downloadPercentage: document.getElementById('download-percentage'),
    downloadProgressFill: document.getElementById('download-progress-fill'),
    skipUpdateBtn: document.getElementById('skip-update'),
    installLaterBtn: document.getElementById('install-later'),
    installUpdateBtn: document.getElementById('install-update'),

    fullscreenProcessing: document.getElementById('fullscreen-processing'),
    fullscreenTitle: document.getElementById('fullscreen-title'),
    fullscreenSubtitle: document.getElementById('fullscreen-subtitle'),
    fullscreenProgressFill: document.getElementById('fullscreen-progress-fill'),
    fullscreenProgressText: document.getElementById('fullscreen-progress-text'),
    fullscreenProcessed: document.getElementById('fullscreen-processed'),
    fullscreenRemaining: document.getElementById('fullscreen-remaining'),
    fullscreenTimeElapsed: document.getElementById('fullscreen-time-elapsed'),
    fullscreenTimeRemaining: document.getElementById('fullscreen-time-remaining'),
    fullscreenCurrentFile: document.getElementById('fullscreen-current-file'),
    cancelProcessingBtn: document.getElementById('cancel-processing'),
    cancelProcessingText: document.getElementById('cancel-processing-text'),
    stageIcon: document.getElementById('stage-icon'),
    stageTitle: document.getElementById('stage-title'),
    stageDescription: document.getElementById('stage-description'),

    enableCrop: document.getElementById('enable-crop'),
    cropMode: document.getElementById('crop-mode'),
    cropSettings: document.querySelector('.crop-settings'),
    cropWidth: document.getElementById('crop-width'),
    cropHeight: document.getElementById('crop-height'),
    cropDimensions: document.getElementById('crop-dimensions'),

    enableRotate: document.getElementById('enable-rotate'),
    rotationAngle: document.getElementById('rotation-angle'),
    flipHorizontal: document.getElementById('flip-horizontal'),
    flipVertical: document.getElementById('flip-vertical'),
    rotateSettings: document.querySelector('.rotate-settings'),

    enableAdjustments: document.getElementById('enable-adjustments'),
    brightnessSlider: document.getElementById('brightness-slider'),
    brightnessValue: document.getElementById('brightness-value'),
    contrastSlider: document.getElementById('contrast-slider'),
    contrastValue: document.getElementById('contrast-value'),
    saturationSlider: document.getElementById('saturation-slider'),
    saturationValue: document.getElementById('saturation-value'),
    adjustmentsSettings: document.querySelector('.adjustments-settings'),

    enableFilters: document.getElementById('enable-filters'),
    filterType: document.getElementById('filter-type'),
    filterStrength: document.getElementById('filter-strength'),
    filterStrengthValue: document.getElementById('filter-strength-value'),
    filterStrengthGroup: document.getElementById('filter-strength-group'),
    filtersSettings: document.querySelector('.filters-settings'),

    preserveExif: document.getElementById('preserve-exif')
};

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

/**
 * Initialize the application by setting up all components and event listeners
 */
function initializeApp() {
    document.body.classList.add('start-page-active');

    setupEventListeners();
    setupWindowControls();
    setupUpdateHandlers();
    setupKeyboardShortcuts();
    setupDropzones();
    setupFileInputs();
    setupCollapsibleSections();
    loadSettings();
    updateUI();
    loadAppVersion();

    if (typeof i18n !== 'undefined') {
        setupLanguageHandling();
    } else {
        setTimeout(() => {
            if (typeof i18n !== 'undefined') {
                setupLanguageHandling();
            }
        }, 100);
    }
}

/**
 * Set up drag and drop zones for file input
 */
function setupDropzones() {
    setupDropzone();
    setupCombinerDropzone();
}

/**
 * Set up language switching and internationalization handling
 */
function setupLanguageHandling() {
    if (elements.languageSelector) {
        elements.languageSelector.addEventListener('change', (e) => {
            if (typeof i18n !== 'undefined') {
                i18n.setLanguage(e.target.value);
            }
        });
    }
}

/**
 * Set up keyboard shortcuts for application functions
 */
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        const isCtrlOrCmd = e.ctrlKey || e.metaKey;

        if (isCtrlOrCmd && (e.code === 'Delete' || e.key === 'Delete')) {
            e.preventDefault();
            clearFiles();
        } else if (isCtrlOrCmd && (e.code === 'Enter' || e.key === 'Enter')) {
            e.preventDefault();
            if (appState.files.length > 0 && !appState.processing.isProcessing) {
                startProcessing();
            }
        } else if (isCtrlOrCmd && (e.code === 'KeyO' || e.key.toLowerCase() === 'o')) {
            e.preventDefault();
            openOutputFolder();
        } else if ((e.code === 'Digit1' || e.code === 'Numpad1') && !isCtrlOrCmd && !e.altKey && !e.shiftKey) {
            e.preventDefault();
            switchTab('optimizer');
        } else if ((e.code === 'Digit2' || e.code === 'Numpad2') && !isCtrlOrCmd && !e.altKey && !e.shiftKey) {
            e.preventDefault();
            switchTab('combiner');
        } else if ((e.code === 'Digit3' || e.code === 'Numpad3') && !isCtrlOrCmd && !e.altKey && !e.shiftKey) {
            e.preventDefault();
            switchTab('help');
        } else if ((e.code === 'Escape' || e.key === 'Escape') && appState.processing.isProcessing) {
            e.preventDefault();
            cancelProcessing();
        }
    });
}

/**
 * Set up general event listeners for UI interactions
 */
function setupEventListeners() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    const startOptions = document.querySelectorAll('.start-option');
    startOptions.forEach(option => {
        option.addEventListener('click', () => {
            const action = option.getAttribute('data-action');
            switchTab(action);
        });

        option.addEventListener('mousemove', (e) => {
            const rect = option.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            option.style.setProperty('--mouse-x', `${x}%`);
            option.style.setProperty('--mouse-y', `${y}%`);
        });
    });

    setupDropzone();
    setupCombinerDropzone();
    setupFileInputs();
    setupOutputFolderControls();
    setupCombinerOutputFolderControls();

    elements.startProcessingBtn?.addEventListener('click', startProcessing);
    elements.clearFilesBtn?.addEventListener('click', clearFiles);
    elements.openOutputFolderBtn?.addEventListener('click', openOutputFolder);

    elements.startCombiningBtn?.addEventListener('click', startCombining);
    elements.combinerClearFilesBtn?.addEventListener('click', clearCombinerFiles);
    elements.combinerOpenOutputFolderBtn?.addEventListener('click', openCombinerOutputFolder);

    elements.cancelProcessingBtn?.addEventListener('click', cancelProcessing);

    setupSettingsEventListeners();
    setupCombinerEventListeners();
    setupRealtimeUpdates();
}

/**
 * Set up window control buttons (minimize, maximize, close)
 */
function setupWindowControls() {
    elements.minimizeBtn?.addEventListener('click', () => {
        if (window.electronAPI?.windowMinimize) {
            window.electronAPI.windowMinimize();
        } else {
        }
    });

    elements.maximizeBtn?.addEventListener('click', () => {
        if (window.electronAPI?.windowMaximize) {
            window.electronAPI.windowMaximize();
        } else {
        }
    });

    elements.closeBtn?.addEventListener('click', () => {
        if (window.electronAPI?.windowClose) {
            window.electronAPI.windowClose();
        } else {
        }
    });
}

/**
 * Set up application update handlers
 */
function setupUpdateHandlers() {
    elements.checkUpdatesBtn?.addEventListener('click', checkForUpdates);
    elements.manualCheckUpdatesBtn?.addEventListener('click', checkForUpdates);

    elements.autoCheckUpdates?.addEventListener('change', (e) => {
        appState.settings.autoCheckUpdates = e.target.checked;
        saveSettings();
    });

    elements.skipUpdateBtn?.addEventListener('click', () => {
        hideUpdateModal();
    });

    elements.installLaterBtn?.addEventListener('click', () => {
        hideUpdateModal();
    });

    elements.installUpdateBtn?.addEventListener('click', () => {
        if (appState.updateInfo.downloaded) {
            installUpdate();
        } else {
            downloadUpdate();
        }
    });

    window.electronAPI?.onUpdateChecking(() => {
        appState.updateInfo.checking = true;
        updateUpdateStatus();
        showToast(getToastMessage('updateChecking'), 'info');
    });

    window.electronAPI?.onUpdateAvailable((info) => {
        appState.updateInfo = {
            checking: false,
            available: true,
            downloading: false,
            downloaded: false,
            error: null,
            info: info
        };
        updateUpdateStatus();
        showUpdateModal(info);
        showToast(getToastMessage('updateAvailable'), 'success');
    });

    window.electronAPI?.onUpdateNotAvailable(() => {
        appState.updateInfo = {
            checking: false,
            available: false,
            downloading: false,
            downloaded: false,
            error: null
        };
        updateUpdateStatus();
        showToast(getToastMessage('updateNotAvailable'), 'info');
    });

    window.electronAPI?.onUpdateError((error) => {
        appState.updateInfo = {
            checking: false,
            available: false,
            downloading: false,
            downloaded: false,
            error: error
        };
        updateUpdateStatus();
        showToast(getToastMessage('updateError'), 'error');
    });

    window.electronAPI?.onUpdateDownloadProgress((progressObj) => {
        updateDownloadProgress(progressObj);
    });

    window.electronAPI?.onUpdateDownloaded((info) => {
        appState.updateInfo.downloading = false;
        appState.updateInfo.downloaded = true;
        updateUpdateStatus();
        updateInstallButton();
        showToast(getToastMessage('updateDownloaded'), 'success');
    });

    window.electronAPI?.onProcessingCancelled(() => {
        handleProcessingCancellation();
    });


}

/**
 * Set up output folder selection controls
 */
function setupOutputFolderControls() {
    const outputModeRadios = document.querySelectorAll('input[name="output-mode"]');
    outputModeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            appState.settings.outputMode = e.target.value;
            updateOutputFolderUI();
            updateOutputFolderDisplay();
        });
    });

    elements.browseOutputFolderBtn?.addEventListener('click', browseForOutputFolder);

    elements.createSubfolder?.addEventListener('change', (e) => {
        appState.settings.createSubfolder = e.target.checked;
        elements.subfolderNameGroup.style.display = e.target.checked ? 'block' : 'none';
        updateOutputFolderDisplay();
    });

    elements.subfolderName?.addEventListener('input', (e) => {
        appState.settings.subfolderName = e.target.value || 'optimized';
        updateOutputFolderDisplay();
    });
}

/**
 * Set up output folder controls for image combiner
 */
function setupCombinerOutputFolderControls() {
    const combinerOutputModeRadios = document.querySelectorAll('input[name="combiner-output-mode"]');
    combinerOutputModeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            appState.settings.combinerOutputMode = e.target.value;
            updateCombinerOutputFolderUI();
            updateCombinerOutputFolderDisplay();
        });
    });

    elements.combinerBrowseOutputFolderBtn?.addEventListener('click', browseForCombinerOutputFolder);

    const recentFoldersSelect = document.getElementById('recent-folders-select');
    if (recentFoldersSelect) {
        recentFoldersSelect.addEventListener('change', function() {
            if (this.value) {
                appState.settings.customOutputFolder = this.value;
                elements.outputFolderInput.value = this.value;
                updateOutputFolderDisplay();
                showToast(getToastMessage('outputFolderSelected'), 'success');
                this.value = '';
            }
        });
    }

    const combinerRecentFoldersSelect = document.getElementById('combiner-recent-folders-select');
    if (combinerRecentFoldersSelect) {
        combinerRecentFoldersSelect.addEventListener('change', function() {
            if (this.value) {
                appState.settings.combinerCustomOutputFolder = this.value;
                elements.combinerOutputFolderInput.value = this.value;
                updateCombinerOutputFolderDisplay();
                showToast(getToastMessage('outputFolderSelected'), 'success');
                this.value = '';
            }
        });
    }
}

/**
 * Set up main dropzone for image file input
 */
function setupDropzone() {
    if (!elements.dropzone) {
        elements.dropzone = document.getElementById('dropzone');
    }
    if (!elements.dropzone) return;

    elements.dropzone.addEventListener('click', (e) => {
        if (e.target === elements.dropzone || e.target.closest('.dropzone-content')) {
            selectImagesUsingDialog();
        }
    });

    elements.dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.dropzone.classList.add('dragover');
    });

    elements.dropzone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        if (!elements.dropzone.contains(e.relatedTarget)) {
            elements.dropzone.classList.remove('dragover');
        }
    });

    elements.dropzone.addEventListener('drop', async (e) => {
        e.preventDefault();
        elements.dropzone.classList.remove('dragover');

        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
            await handleDroppedImageFiles(files);
        }
    });
}

/**
 * Set up dropzone for image combiner file input
 */
function setupCombinerDropzone() {
    if (!elements.combinerDropzone) return;
    
    elements.combinerDropzone.replaceWith(elements.combinerDropzone.cloneNode(true));
    elements.combinerDropzone = document.getElementById('combiner-dropzone');

    elements.combinerDropzone.addEventListener('click', (e) => {
        if (e.target === elements.combinerDropzone || e.target.closest('.dropzone-content')) {
            selectCombinerFilesUsingDialog();
        }
    });

    elements.combinerDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.combinerDropzone.classList.add('dragover');
    });

    elements.combinerDropzone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        if (!elements.combinerDropzone.contains(e.relatedTarget)) {
            elements.combinerDropzone.classList.remove('dragover');
        }
    });

    elements.combinerDropzone.addEventListener('drop', async (e) => {
        e.preventDefault();
        elements.combinerDropzone.classList.remove('dragover');

        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
            await handleDroppedCombinerFiles(files);
        }
    });
}

/**
 * Set up file input elements and their event handlers
 */
function setupFileInputs() {
    if (elements.fileInputFiles) {
        elements.fileInputFiles.replaceWith(elements.fileInputFiles.cloneNode(true));
        elements.fileInputFiles = document.getElementById('file-input-files');
    }
    
    if (elements.combinerFileInput) {
        elements.combinerFileInput.replaceWith(elements.combinerFileInput.cloneNode(true));
        elements.combinerFileInput = document.getElementById('combiner-file-input');
    }

    elements.fileInputFiles?.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            await handleSelectedImageFiles(files);
        }
        e.target.value = '';
    });

    elements.combinerFileInput?.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 0) {
            await handleSelectedCombinerFiles(files);
        }
        e.target.value = '';
    });
}

/**
 * Show fullscreen processing overlay
 * @param {string} [type='processing'] - Type of processing to display
 */
function showFullscreenProcessing(type = 'processing') {
    if (elements.fullscreenProcessing) {
        elements.fullscreenProcessing.style.display = 'flex';

        if (type === 'processing') {
            elements.fullscreenTitle.textContent = typeof i18n !== 'undefined' ? i18n.t('processing.fullscreen_title') : 'Processing Images';
            elements.fullscreenSubtitle.textContent = typeof i18n !== 'undefined' ? i18n.t('processing.fullscreen_subtitle') : 'Please wait while we optimize your images';
            elements.cancelProcessingText.textContent = typeof i18n !== 'undefined' ? i18n.t('processing.fullscreen_cancel') : 'Cancel Processing';
        } else {
            elements.fullscreenTitle.textContent = typeof i18n !== 'undefined' ? i18n.t('combining.fullscreen_title') : 'Combining Images';
            elements.fullscreenSubtitle.textContent = typeof i18n !== 'undefined' ? i18n.t('combining.fullscreen_subtitle') : 'Please wait while we combine your images';
            elements.cancelProcessingText.textContent = typeof i18n !== 'undefined' ? i18n.t('combining.fullscreen_cancel') : 'Cancel Combining';
        }

        updateFullscreenProgress(0, 'preparing', 0, 0);
    }
}

/**
 * Hide fullscreen processing overlay
 */
function hideFullscreenProcessing() {
    if (elements.fullscreenProcessing) {
        elements.fullscreenProcessing.style.display = 'none';
    }
}

/**
 * Update fullscreen processing progress display
 * @param {number} percentage - Progress percentage (0-100)
 * @param {string} stage - Current processing stage
 * @param {number} processed - Number of files processed
 * @param {number} total - Total number of files
 */
function updateFullscreenProgress(percentage, stage, processed, total) {
    if (!elements.fullscreenProcessing) return;

    if (elements.fullscreenProgressFill) {
        elements.fullscreenProgressFill.style.width = `${percentage}%`;
    }

    if (elements.fullscreenProgressText) {
        elements.fullscreenProgressText.textContent = `${Math.floor(percentage)}%`;
    }

    if (elements.fullscreenProcessed) {
        elements.fullscreenProcessed.textContent = processed.toString();
    }

    if (elements.fullscreenRemaining) {
        elements.fullscreenRemaining.textContent = (total - processed).toString();
    }

    updateProcessingStage(stage);
    updateTimeDisplays();
}

/**
 * Update processing stage display with appropriate icon and title
 * @param {string} stage - Processing stage identifier
 */
function updateProcessingStage(stage) {
    if (!elements.stageTitle || !elements.stageIcon) return;

    const stageData = getStageData(stage);
    elements.stageTitle.textContent = stageData.title;
    elements.stageDescription.textContent = stageData.description;
    elements.stageIcon.className = `fas ${stageData.icon}`;
}

/**
 * Get stage data including icon, title and description
 * @param {string} stage - Processing stage identifier
 * @returns {Object} Stage data object
 */
function getStageData(stage) {
    const processingStages = {
        preparing: {
            title: typeof i18n !== 'undefined' ? i18n.t('processing.stage_preparing') : 'Preparing...',
            description: '',
            icon: 'fa-cogs'
        },
        analyzing: {
            title: typeof i18n !== 'undefined' ? i18n.t('processing.stage_analyzing') : 'Analyzing...',
            description: '',
            icon: 'fa-search'
        },
        processing: {
            title: typeof i18n !== 'undefined' ? i18n.t('processing.stage_processing') : 'Processing...',
            description: '',
            icon: 'fa-cogs'
        },
        watermark: {
            title: typeof i18n !== 'undefined' ? i18n.t('processing.stage_applying_watermark') : 'Applying watermark...',
            description: '',
            icon: 'fa-copyright'
        },
        resizing: {
            title: typeof i18n !== 'undefined' ? i18n.t('processing.stage_resizing') : 'Resizing...',
            description: '',
            icon: 'fa-expand-arrows-alt'
        },
        converting: {
            title: typeof i18n !== 'undefined' ? i18n.t('processing.stage_converting') : 'Converting format...',
            description: '',
            icon: 'fa-exchange-alt'
        },
        saving: {
            title: typeof i18n !== 'undefined' ? i18n.t('processing.stage_saving') : 'Saving...',
            description: '',
            icon: 'fa-save'
        },
        finalizing: {
            title: typeof i18n !== 'undefined' ? i18n.t('processing.stage_finalizing') : 'Finalizing...',
            description: '',
            icon: 'fa-check'
        }
    };

    const combiningStages = {
        loading: {
            title: typeof i18n !== 'undefined' ? i18n.t('combining.stage_loading') : 'Loading images...',
            description: '',
            icon: 'fa-download'
        },
        extracting: {
            title: typeof i18n !== 'undefined' ? i18n.t('combining.stage_extracting') : 'Extracting PDF pages...',
            description: '',
            icon: 'fa-file-pdf'
        },
        analyzing: {
            title: typeof i18n !== 'undefined' ? i18n.t('combining.stage_analyzing') : 'Analyzing dimensions...',
            description: '',
            icon: 'fa-ruler'
        },
        scaling: {
            title: typeof i18n !== 'undefined' ? i18n.t('combining.stage_scaling') : 'Scaling images...',
            description: '',
            icon: 'fa-expand-arrows-alt'
        },
        arranging: {
            title: typeof i18n !== 'undefined' ? i18n.t('combining.stage_arranging') : 'Arranging layout...',
            description: '',
            icon: 'fa-layer-group'
        },
        compositing: {
            title: typeof i18n !== 'undefined' ? i18n.t('combining.stage_compositing') : 'Compositing images...',
            description: '',
            icon: 'fa-magic'
        },
        saving: {
            title: typeof i18n !== 'undefined' ? i18n.t('combining.stage_saving') : 'Saving combined image...',
            description: '',
            icon: 'fa-save'
        }
    };

    if (appState.processing.isProcessing) {
        return processingStages[stage] || processingStages.processing;
    } else if (appState.combining.isCombining) {
        return combiningStages[stage] || combiningStages.loading;
    }

    return processingStages.preparing;
}

/**
 * Update time displays for processing duration and remaining time
 */
function updateTimeDisplays() {
    const now = Date.now();

    if (appState.processing.isProcessing && appState.processing.startTime) {
        const elapsed = now - appState.processing.startTime;
        const elapsedFormatted = formatTime(elapsed);

        if (elements.fullscreenTimeElapsed) {
            elements.fullscreenTimeElapsed.textContent = elapsedFormatted;
        }

        if (appState.processing.processed > 0) {
            const avgTimePerFile = elapsed / appState.processing.processed;
            const remaining = (appState.processing.total - appState.processing.processed) * avgTimePerFile;
            const remainingFormatted = formatTime(remaining);

            if (elements.fullscreenTimeRemaining) {
                elements.fullscreenTimeRemaining.innerHTML = `<span data-i18n="processing.estimated">${typeof i18n !== 'undefined' ? i18n.t('processing.estimated') : 'estimated'}</span> ${remainingFormatted}`;
            }
        } else if (appState.processing.total > 0 && elapsed > 3000) {
            let estimatedTimePerFile = 2000;

            if (appState.processing.total > 20) {
                estimatedTimePerFile = 1500;
            } else if (appState.processing.total > 5) {
                estimatedTimePerFile = 2000;
            } else {
                estimatedTimePerFile = 3000;
            }

            const remaining = (appState.processing.total - appState.processing.processed) * estimatedTimePerFile;
            const remainingFormatted = formatTime(remaining);

            if (elements.fullscreenTimeRemaining) {
                elements.fullscreenTimeRemaining.innerHTML = `<span data-i18n="processing.estimated">${typeof i18n !== 'undefined' ? i18n.t('processing.estimated') : 'estimated'}</span> ${remainingFormatted}`;
            }
        } else {
            if (elements.fullscreenTimeRemaining) {
                elements.fullscreenTimeRemaining.innerHTML = `<span data-i18n="processing.calculating">${typeof i18n !== 'undefined' ? i18n.t('processing.calculating') : 'calculating...'}</span>`;
            }
        }
    } else if (appState.combining.isCombining && appState.combining.startTime) {
        const elapsed = now - appState.combining.startTime;
        const elapsedFormatted = formatTime(elapsed);

        if (elements.fullscreenTimeElapsed) {
            elements.fullscreenTimeElapsed.textContent = elapsedFormatted;
        }

        if (elapsed > 1000) {
            const fileCount = appState.combinerFiles.length;
            let estimatedTotalTime = 20000;

            appState.combinerFiles.forEach(file => {
                if (file.isPDF) {
                    estimatedTotalTime += 20000 + (5 * 3000);
                } else {
                    if (file.size && file.size > 5 * 1024 * 1024) {
                        estimatedTotalTime += 5000;
                    } else if (file.size && file.size > 1 * 1024 * 1024) {
                        estimatedTotalTime += 3000;
                    } else {
                        estimatedTotalTime += 2000;
                    }
                }
            });

            if (fileCount > 10) {
                estimatedTotalTime += 15000;
            } else if (fileCount > 5) {
                estimatedTotalTime += 8000;
            }

            if (fileCount > 8) {
                estimatedTotalTime += 12000;
            } else if (fileCount > 4) {
                estimatedTotalTime += 6000;
            }
            let adjustedEstimate = estimatedTotalTime;
            const currentStage = appState.combining.stage;

            if (currentStage === 'analyzing' || currentStage === 'scaling' ||
                currentStage === 'arranging' || currentStage === 'compositing' ||
                currentStage === 'saving') {
                adjustedEstimate = elapsed + (elapsed * 0.67);
            }

            const remaining = Math.max(0, adjustedEstimate - elapsed);
            const remainingFormatted = formatTime(remaining);

            if (elements.fullscreenTimeRemaining) {
                elements.fullscreenTimeRemaining.innerHTML = `<span data-i18n="processing.estimated">${typeof i18n !== 'undefined' ? i18n.t('processing.estimated') : 'estimated'}</span> ${remainingFormatted}`;
            }
        } else {
            if (elements.fullscreenTimeRemaining) {
                elements.fullscreenTimeRemaining.innerHTML = `<span data-i18n="processing.calculating">${typeof i18n !== 'undefined' ? i18n.t('processing.calculating') : 'calculating...'}</span>`;
            }
        }
    } else {
        if (elements.fullscreenTimeElapsed) {
            elements.fullscreenTimeElapsed.textContent = '00:00';
        }
        if (elements.fullscreenTimeRemaining) {
            elements.fullscreenTimeRemaining.innerHTML = `<span data-i18n="processing.estimated">${typeof i18n !== 'undefined' ? i18n.t('processing.estimated') : 'estimated'}</span> 00:00`;
        }
    }
}

/**
 * Format time from milliseconds to human readable format
 * @param {number} milliseconds - Time in milliseconds
 * @returns {string} Formatted time string
 */
function formatTime(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
        return `${hours.toString().padStart(2, '0')}:${(minutes % 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
    } else {
        return `${minutes.toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
    }
}

/**
 * Cancel the current processing operation
 */
function cancelProcessing() {
    if (appState.processing.isProcessing) {
        appState.processing.cancelled = true;
        if (window.electronAPI?.cancelProcessing) {
            window.electronAPI.cancelProcessing();
        }
    } else if (appState.combining.isCombining) {
        appState.combining.cancelled = true;
        handleCombiningCancellation();
    }
}

/**
 * Handle processing cancellation cleanup
 */
function handleProcessingCancellation() {
    appState.processing.isProcessing = false;
    appState.processing.cancelled = true;
    hideFullscreenProcessing();
    if (elements.startProcessingBtn) {
        elements.startProcessingBtn.disabled = false;
    }
    showToast(getToastMessage('processingCancelled'), 'warning');
}

/**
 * Handle combining cancellation cleanup
 */
function handleCombiningCancellation() {
    appState.combining.isCombining = false;
    appState.combining.cancelled = true;
    hideFullscreenProcessing();
    elements.startCombiningBtn.disabled = false;
    showToast(getToastMessage('combiningCancelled'), 'warning');
}

/**
 * Show dialog to choose between selecting files or folders
 * @returns {Promise<string>} 'files', 'folder', or 'cancel'
 */
function showSelectionDialog() {
    return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1200;
        `;
        
        const dialog = document.createElement('div');
        dialog.className = 'modal-content';
        dialog.style.cssText = `
            background: var(--bg-secondary);
            border: 1px solid var(--border-color);
            border-radius: 12px;
            padding: 2rem;
            max-width: 400px;
            width: 90%;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        `;
        
        dialog.innerHTML = `
            <h3 style="margin-bottom: 1rem; color: var(--text-primary);">Select Input Type</h3>
            <p style="margin-bottom: 2rem; color: var(--text-secondary);">Choose what you want to add:</p>
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button id="select-files-btn" class="btn btn-primary" style="flex: 1;">
                    <i class="fas fa-file-image"></i> Select Files
                </button>
                <button id="select-folder-btn" class="btn btn-secondary" style="flex: 1;">
                    <i class="fas fa-folder"></i> Select Folder
                </button>
            </div>
            <div style="display: flex; gap: 1rem; justify-content: center; margin-top: 1rem;">
                <button id="cancel-selection-btn" class="btn btn-outline" style="flex: 1;">
                    <i class="fas fa-times"></i> Cancel
                </button>
            </div>
        `;
        
        modal.appendChild(dialog);
        document.body.appendChild(modal);
        
        const selectFilesBtn = dialog.querySelector('#select-files-btn');
        const selectFolderBtn = dialog.querySelector('#select-folder-btn');
        const cancelBtn = dialog.querySelector('#cancel-selection-btn');
        
        const cleanup = () => {
            document.body.removeChild(modal);
        };
        
        selectFilesBtn.addEventListener('click', () => {
            cleanup();
            resolve('files');
        });
        
        selectFolderBtn.addEventListener('click', () => {
            cleanup();
            resolve('folder');
        });
        
        cancelBtn.addEventListener('click', () => {
            cleanup();
            resolve('cancel');
        });
        
        const handleKeydown = (e) => {
            if (e.key === 'Escape') {
                cleanup();
                document.removeEventListener('keydown', handleKeydown);
                resolve('cancel');
            }
        };
        document.addEventListener('keydown', handleKeydown);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                cleanup();
                resolve('cancel');
            }
        });
    });
}

/**
 * Show dialog for selecting images or folders
 */
async function selectImagesUsingDialog() {
    try {
        if (!window.electronAPI || !window.electronAPI.selectImages) {
            if (elements.fileInputFiles) {
                elements.fileInputFiles.click();
            }
            return;
        }
        
        const choice = await showSelectionDialog();
        if (choice === 'cancel') return;
        
        let result;
        if (choice === 'folder') {
            result = await window.electronAPI.selectFolder(
                appState.settings.includeSubdirectories, 
                appState.settings.copyNonImages
            );
            
            if (result && result.success && !result.canceled) {
                if (result.files && result.files.length > 0) {
                    appState.files.push(...result.files);
                    
                    if (appState.settings.copyNonImages && result.nonImageFiles && result.nonImageFiles.length > 0) {
                        appState.nonImageFiles.push(...result.nonImageFiles);
                        showToast(`${result.files.length} images and ${result.nonImageFiles.length} other files added`, 'success');
                    } else {
                        showToast(`${result.files.length} ${getToastMessage('filesAdded')}`, 'success');
                    }
                    
                    updateFileList();
                    updateFileStats();
                    updateOutputFolderDisplay();
                    document.dispatchEvent(new CustomEvent('files-updated'));
                } else {
                    showToast(getToastMessage('noImageFiles'), 'warning');
                }
            }
        } else {
            result = await window.electronAPI.selectImages();
            
            if (result && result.success && !result.canceled) {
                if (result.files && result.files.length > 0) {
                    appState.files.push(...result.files);
                    updateFileList();
                    updateFileStats();
                    updateOutputFolderDisplay();
                    document.dispatchEvent(new CustomEvent('files-updated'));
                    showToast(`${result.files.length} ${getToastMessage('filesAdded')}`, 'success');
                } else {
                    showToast(getToastMessage('noImageFiles'), 'warning');
                }
            } else if (result && result.canceled) {
                return;
            } else {
                showToast(getToastMessage('noImageFiles'), 'warning');
            }
        }
    } catch (error) {
        showToast(getToastMessage('failedToSelectImages'), 'error');
    }
}

async function selectCombinerFilesUsingDialog() {
    try {
        if (elements.combinerFileInput) {
            elements.combinerFileInput.click();
        }
    } catch (error) {
        showToast(getToastMessage('failedToSelectFiles'), 'error');
    }
}

/**
 * Reads a File object as ArrayBuffer
 * @param {File} file - Browser File object
 * @returns {Promise<ArrayBuffer>} File data as ArrayBuffer
 */
/**
 * Read a file as an ArrayBuffer
 * @param {File} file - File object to read
 * @returns {Promise<ArrayBuffer>} File contents as ArrayBuffer
 */
async function readFileAsBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            resolve(reader.result);
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

/**
 * Creates a temporary file path for buffer data
 * @param {ArrayBuffer} buffer - Image buffer data
 * @param {string} extension - File extension
 * @returns {null} Currently returns null as temp files are not used
 */
async function writeBufferToTempFile(buffer, extension) {
    return null;
}

/**
 * Handle selected image files from file input
 * @param {FileList|Array} files - Selected files
 */
async function handleSelectedImageFiles(files) {
    try {
        const validFiles = [];

        for (const file of files) {
            const fileName = file.name;

            if (fileName && isImageFile(fileName)) {
                try {
                    const buffer = await readFileAsBuffer(file);

                    const fileInfo = {
                        path: file.path || null,
                        name: fileName,
                        size: file.size,
                        extension: fileName.substring(fileName.lastIndexOf('.')).toLowerCase(),
                        directory: file.path ? file.path.substring(0, file.path.lastIndexOf('/') || file.path.lastIndexOf('\\')) : null,
                        isImage: true,
                        modified: file.lastModified ? new Date(file.lastModified) : new Date(),
                        created: file.lastModified ? new Date(file.lastModified) : new Date(),
                        buffer: buffer,
                        fileObject: file
                    };

                    validFiles.push(fileInfo);
                } catch (error) {
                }
            }
        }

        if (validFiles.length > 0) {
            appState.files.push(...validFiles);
            updateFileList();
            updateFileStats();
            updateOutputFolderDisplay();
            document.dispatchEvent(new CustomEvent('files-updated'));
            showToast(`${validFiles.length} ${getToastMessage('filesAdded')}`, 'success');
        } else {
            showToast(getToastMessage('noImageFiles'), 'warning');
        }
    } catch (error) {
        showToast(getToastMessage('failedToProcessFiles'), 'error');
    }
}

/**
 * Handle selected files for image combiner
 * @param {FileList|Array} files - Selected files
 */
async function handleSelectedCombinerFiles(files) {
    try {
        const validFiles = [];

        for (const file of files) {
            const fileName = file.name;


            if (fileName && (isImageFile(fileName) || isPDFFile(fileName))) {
                try {
                    const buffer = await readFileAsBuffer(file);
                    const ext = window.nodeAPI?.path?.extname(fileName).toLowerCase();

                    let tempFilePath = null;
                    if (ext === '.pdf' && !file.path) {
                        tempFilePath = await writeBufferToTempFile(buffer, ext);
                    }

                    const fileInfo = {
                        path: file.path || tempFilePath,
                        name: fileName,
                        size: file.size,
                        extension: ext,
                        directory: file.path ? window.nodeAPI?.path?.dirname(file.path) : window.nodeAPI?.os?.homedir(),
                        isImage: isImageFile(fileName),
                        isPDF: ext === '.pdf',
                        modified: file.lastModified ? new Date(file.lastModified) : new Date(),
                        created: file.lastModified ? new Date(file.lastModified) : new Date(),
                        buffer: buffer,
                        fileObject: file,
                        tempFilePath: tempFilePath,
                        isTemporary: !!tempFilePath
                    };

                    validFiles.push(fileInfo);
                } catch (error) {
                }
            }
        }

        if (validFiles.length > 0) {
            appState.combinerFiles.push(...validFiles);
            updateCombinerFileList();
            updateCombinerFileStats();
            updateCombinerOutputFolderDisplay();
            showToast(`${validFiles.length} ${getToastMessage('filesAdded')}`, 'success');
        } else {
            showToast(getToastMessage('noValidFiles'), 'warning');
        }
    } catch (error) {
        showToast(getToastMessage('failedToProcessFiles'), 'error');
    }
}

async function handleDroppedImageFiles(files) {
    return await handleSelectedImageFiles(files);
}

async function handleDroppedCombinerFiles(files) {
    return await handleSelectedCombinerFiles(files);
}

function setupSettingsEventListeners() {
    elements.changeCompression?.addEventListener('change', (e) => {
        appState.settings.changeCompression = e.target.checked;
        updateUI();
    });

    elements.compressionQuality?.addEventListener('input', (e) => {
        appState.settings.compressionQuality = parseInt(e.target.value);
        if (elements.compressionValue) {
            elements.compressionValue.textContent = e.target.value;
        }
    });

    elements.backgroundColor?.addEventListener('input', (e) => {
        appState.settings.backgroundColor = e.target.value;
        if (elements.backgroundColorText) {
            elements.backgroundColorText.value = e.target.value;
        }
    });

    elements.backgroundColorText?.addEventListener('input', (e) => {
        const color = e.target.value;
        if (isValidColor(color)) {
            appState.settings.backgroundColor = color;
            if (elements.backgroundColor) {
                elements.backgroundColor.value = color;
            }
        }
    });

    elements.includeSubdirectories?.addEventListener('change', (e) => {
        appState.settings.includeSubdirectories = e.target.checked;
    });

    elements.copyNonImages?.addEventListener('change', (e) => {
        appState.settings.copyNonImages = e.target.checked;
    });

    elements.preserveStructure?.addEventListener('change', (e) => {
        appState.settings.preserveStructure = e.target.checked;
    });

    elements.enableBatchRename?.addEventListener('change', (e) => {
        appState.settings.enableBatchRename = e.target.checked;
    });

    elements.namePattern?.addEventListener('input', (e) => {
        appState.settings.namePattern = e.target.value;
    });

    elements.counterStart?.addEventListener('input', (e) => {
        appState.settings.counterStart = parseInt(e.target.value) || 1;
    });

    elements.resetCounter?.addEventListener('change', (e) => {
        appState.settings.resetCounter = e.target.checked;
    });

    elements.changeCase?.addEventListener('change', (e) => {
        appState.settings.changeCase = e.target.checked;
    });

    elements.letterCase?.addEventListener('change', (e) => {
        appState.settings.letterCase = e.target.value;
    });

    elements.enableWatermark?.addEventListener('change', (e) => {
        appState.settings.enableWatermark = e.target.checked;
        updateUI();
    });

    elements.selectWatermarkBtn?.addEventListener('click', selectWatermark);

    elements.watermarkPosition?.addEventListener('change', (e) => {
        appState.settings.watermarkPosition = e.target.value;
    });

    elements.watermarkOpacity?.addEventListener('input', (e) => {
        appState.settings.watermarkOpacity = parseInt(e.target.value);
        if (elements.opacityValue) {
            elements.opacityValue.textContent = e.target.value + '%';
        }
    });

    elements.watermarkSize?.addEventListener('input', (e) => {
        appState.settings.watermarkSize = parseInt(e.target.value);
        if (elements.sizeValue) {
            elements.sizeValue.textContent = e.target.value + '%';
        }
    });

    elements.enableResize?.addEventListener('change', (e) => {
        appState.settings.enableResize = e.target.checked;
    });

    elements.resizeWidth?.addEventListener('input', (e) => {
        appState.settings.resizeWidth = parseInt(e.target.value) || 1920;
    });

    elements.resizeHeight?.addEventListener('input', (e) => {
        appState.settings.resizeHeight = parseInt(e.target.value) || 1080;
    });

    elements.resizeMode?.addEventListener('change', (e) => {
        appState.settings.resizeMode = e.target.value;
    });

    elements.maintainAspect?.addEventListener('change', (e) => {
        appState.settings.maintainAspect = e.target.checked;
    });

    elements.enlargeImages?.addEventListener('change', (e) => {
        appState.settings.enlargeImages = e.target.checked;
    });

    elements.changeFormat?.addEventListener('change', (e) => {
        appState.settings.changeFormat = e.target.checked;
    });

    elements.outputFormat?.addEventListener('change', (e) => {
        appState.settings.outputFormat = e.target.value;
    });
}

function setupCombinerEventListeners() {
    elements.combinerVertical?.addEventListener('change', (e) => {
        if (e.target.checked) {
            appState.settings.combinerAlignment = 'vertical';
        }
    });

    elements.combinerHorizontal?.addEventListener('change', (e) => {
        if (e.target.checked) {
            appState.settings.combinerAlignment = 'horizontal';
        }
    });

    elements.combinerSpacing?.addEventListener('input', (e) => {
        appState.settings.combinerSpacing = parseInt(e.target.value);
        if (elements.combinerSpacingValue) {
            elements.combinerSpacingValue.textContent = e.target.value + 'px';
        }
    });

    elements.combinerMaxWidth?.addEventListener('input', (e) => {
        appState.settings.combinerMaxWidth = parseInt(e.target.value) || 3000;
    });

    elements.combinerMaxHeight?.addEventListener('input', (e) => {
        appState.settings.combinerMaxHeight = parseInt(e.target.value) || 3000;
    });

    elements.combinerBackgroundColor?.addEventListener('input', (e) => {
        appState.settings.combinerBackgroundColor = e.target.value;
        if (elements.combinerBackgroundColorText) {
            elements.combinerBackgroundColorText.value = e.target.value;
        }
    });

    elements.combinerBackgroundColorText?.addEventListener('input', (e) => {
        const color = e.target.value;
        if (isValidColor(color)) {
            appState.settings.combinerBackgroundColor = color;
            if (elements.combinerBackgroundColor) {
                elements.combinerBackgroundColor.value = color;
            }
        }
    });

    elements.combinerOutputFormat?.addEventListener('change', (e) => {
        appState.settings.combinerOutputFormat = e.target.value;
    });

    elements.combinerQuality?.addEventListener('input', (e) => {
        appState.settings.combinerQuality = parseInt(e.target.value);
        if (elements.combinerQualityValue) {
            elements.combinerQualityValue.textContent = e.target.value;
        }
    });
}

function setupRealtimeUpdates() {
    elements.compressionQuality?.addEventListener('input', (e) => {
        if (elements.compressionValue) {
            elements.compressionValue.textContent = e.target.value;
        }
    });

    elements.watermarkOpacity?.addEventListener('input', (e) => {
        if (elements.opacityValue) {
            elements.opacityValue.textContent = e.target.value + '%';
        }
    });

    elements.watermarkSize?.addEventListener('input', (e) => {
        if (elements.sizeValue) {
            elements.sizeValue.textContent = e.target.value + '%';
        }
    });

    elements.combinerSpacing?.addEventListener('input', (e) => {
        if (elements.combinerSpacingValue) {
            elements.combinerSpacingValue.textContent = e.target.value + 'px';
        }
    });

    elements.combinerQuality?.addEventListener('input', (e) => {
        if (elements.combinerQualityValue) {
            elements.combinerQualityValue.textContent = e.target.value;
        }
    });

    elements.enableCrop?.addEventListener('change', (e) => {
        appState.settings.enableCrop = e.target.checked;
        if (elements.cropSettings) {
            elements.cropSettings.style.display = e.target.checked ? 'block' : 'none';
        }
    });

    elements.cropMode?.addEventListener('change', (e) => {
        appState.settings.cropMode = e.target.value;
        if (elements.cropDimensions) {
            elements.cropDimensions.style.display = e.target.value === 'custom' ? 'flex' : 'none';
        }
    });

    elements.cropWidth?.addEventListener('input', (e) => {
        appState.settings.cropWidth = parseInt(e.target.value) || 1920;
    });

    elements.cropHeight?.addEventListener('input', (e) => {
        appState.settings.cropHeight = parseInt(e.target.value) || 1080;
    });

    elements.enableRotate?.addEventListener('change', (e) => {
        appState.settings.enableRotate = e.target.checked;
        if (elements.rotateSettings) {
            elements.rotateSettings.style.display = e.target.checked ? 'block' : 'none';
        }
    });

    elements.rotationAngle?.addEventListener('change', (e) => {
        appState.settings.rotationAngle = parseInt(e.target.value);
    });

    elements.flipHorizontal?.addEventListener('change', (e) => {
        appState.settings.flipHorizontal = e.target.checked;
    });

    elements.flipVertical?.addEventListener('change', (e) => {
        appState.settings.flipVertical = e.target.checked;
    });

    elements.enableAdjustments?.addEventListener('change', (e) => {
        appState.settings.enableAdjustments = e.target.checked;
        if (elements.adjustmentsSettings) {
            elements.adjustmentsSettings.style.display = e.target.checked ? 'block' : 'none';
        }
    });

    elements.brightnessSlider?.addEventListener('input', (e) => {
        appState.settings.brightness = parseInt(e.target.value);
        if (elements.brightnessValue) {
            elements.brightnessValue.textContent = e.target.value;
        }
    });

    elements.contrastSlider?.addEventListener('input', (e) => {
        appState.settings.contrast = parseInt(e.target.value);
        if (elements.contrastValue) {
            elements.contrastValue.textContent = e.target.value;
        }
    });

    elements.saturationSlider?.addEventListener('input', (e) => {
        appState.settings.saturation = parseInt(e.target.value);
        if (elements.saturationValue) {
            elements.saturationValue.textContent = e.target.value;
        }
    });

    elements.enableFilters?.addEventListener('change', (e) => {
        appState.settings.enableFilters = e.target.checked;
        if (elements.filtersSettings) {
            elements.filtersSettings.style.display = e.target.checked ? 'block' : 'none';
        }
    });

    elements.filterType?.addEventListener('change', (e) => {
        appState.settings.filterType = e.target.value;
        if (elements.filterStrengthGroup) {
            elements.filterStrengthGroup.style.display = (e.target.value !== 'none') ? 'block' : 'none';
        }
    });

    elements.filterStrength?.addEventListener('input', (e) => {
        appState.settings.filterStrength = parseInt(e.target.value);
        if (elements.filterStrengthValue) {
            elements.filterStrengthValue.textContent = e.target.value;
        }
    });

    elements.preserveExif?.addEventListener('change', (e) => {
        appState.settings.preserveExif = e.target.checked;
    });
}

function switchTab(tabId) {
    if (tabId === 'start') {
        document.body.classList.add('start-page-active');
    } else {
        document.body.classList.remove('start-page-active');
    }

    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');

    navItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('data-tab') === tabId) {
            item.classList.add('active');
        }
    });

    tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === `${tabId}-tab`) {
            content.classList.add('active');
        }
    });
}

/**
 * Update the file list display with current files
 */
function updateFileList() {
    if (!elements.fileList) return;

    elements.fileList.innerHTML = '';

    const totalFiles = appState.files.length + appState.nonImageFiles.length;
    
    if (totalFiles === 0) {
        if (elements.fileListContainer) {
            elements.fileListContainer.style.display = 'none';
        }
        if (elements.processingControls) {
            elements.processingControls.style.display = 'none';
        }
        return;
    }

    if (elements.fileListContainer) {
        elements.fileListContainer.style.display = 'block';
    }
    if (elements.processingControls) {
        elements.processingControls.style.display = 'flex';
    }

    appState.files.forEach((file, index) => {
        const fileItem = createFileItem(file, index);
        elements.fileList.appendChild(fileItem);
    });
    
    appState.nonImageFiles.forEach((file, index) => {
        const fileItem = createNonImageFileItem(file, index);
        elements.fileList.appendChild(fileItem);
    });
}

function updateCombinerFileList() {
    if (!elements.combinerFileList) return;

    elements.combinerFileList.innerHTML = '';

    if (appState.combinerFiles.length === 0) {
        elements.combinerFileListContainer.style.display = 'none';
        elements.combinerProcessingControls.style.display = 'none';
        return;
    }

    elements.combinerFileListContainer.style.display = 'block';
    elements.combinerProcessingControls.style.display = 'flex';

    appState.combinerFiles.forEach((file, index) => {
        const fileItem = createCombinerFileItem(file, index);
        elements.combinerFileList.appendChild(fileItem);
    });
}

/**
 * Create a file item element for image files
 * @param {Object} file - File info object
 * @param {number} index - File index
 * @returns {HTMLElement} File item element
 */
function createFileItem(file, index) {
    const item = document.createElement('div');
    item.className = 'file-item';

    const icon = getFileIcon(file.extension);
    const size = formatFileSize(file.size);

    item.innerHTML = `
        <div class="file-icon">
            <i class="fas ${icon}"></i>
        </div>
        <div class="file-info">
            <div class="file-name">${file.name}</div>
            <div class="file-path">${file.directory || (typeof i18n !== 'undefined' ? i18n.t('common.local_file') : 'Local file')}</div>
        </div>
        <div class="file-size">${size}</div>
        <button class="btn btn-sm btn-outline remove-file-btn" data-index="${index}">
            <i class="fas fa-times"></i>
        </button>
    `;

    const removeBtn = item.querySelector('.remove-file-btn');
    removeBtn.addEventListener('click', () => {
        removeFile(index);
    });

    return item;
}

/**
 * Create a file item element for non-image files
 * @param {Object} file - Non-image file info
 * @param {number} index - File index
 * @returns {HTMLElement} File item element
 */
function createNonImageFileItem(file, index) {
    const item = document.createElement('div');
    item.className = 'file-item non-image-file';

    const icon = getFileIcon(file.extension);
    const size = formatFileSize(file.size);

    item.innerHTML = `
        <div class="file-icon">
            <i class="fas ${icon}" style="color: #888;"></i>
        </div>
        <div class="file-info">
            <div class="file-name">${file.name} <span style="font-size: 0.8em; color: #888;">(non-image)</span></div>
            <div class="file-path">${file.directory || (typeof i18n !== 'undefined' ? i18n.t('common.local_file') : 'Local file')}</div>
        </div>
        <div class="file-size">${size}</div>
        <button class="btn btn-sm btn-outline remove-non-image-file-btn" data-index="${index}">
            <i class="fas fa-times"></i>
        </button>
    `;

    const removeBtn = item.querySelector('.remove-non-image-file-btn');
    removeBtn.addEventListener('click', () => {
        removeNonImageFile(index);
    });

    return item;
}

function createCombinerFileItem(file, index) {
    const item = document.createElement('div');
    item.className = 'file-item';

    const icon = file.isPDF ? 'fa-file-pdf' : getFileIcon(file.extension);
    const size = formatFileSize(file.size);
    const statusText = file.isTemporary ? ' (temp)' : '';

    item.innerHTML = `
        <div class="file-icon">
            <i class="fas ${icon}"></i>
        </div>
        <div class="file-info">
            <div class="file-name">${file.name}${statusText}</div>
            <div class="file-path">${file.directory || (typeof i18n !== 'undefined' ? i18n.t('common.local_file') : 'Local file')}</div>
        </div>
        <div class="file-size">${size}</div>
        <button class="btn btn-sm btn-outline remove-file-btn" data-index="${index}">
            <i class="fas fa-times"></i>
        </button>
    `;

    const removeBtn = item.querySelector('.remove-file-btn');
    removeBtn.addEventListener('click', () => {
        removeCombinerFile(index);
    });

    return item;
}

/**
 * Remove a file from the input list
 * @param {number} index - Index of file to remove
 */
async function removeFile(index) {
    appState.files.splice(index, 1);
    updateFileList();
    updateFileStats();
    updateOutputFolderDisplay();
}

/**
 * Remove a non-image file from the list
 * @param {number} index - Index of file to remove
 */
async function removeNonImageFile(index) {
    appState.nonImageFiles.splice(index, 1);
    updateFileList();
    updateFileStats();
    updateOutputFolderDisplay();
}

async function removeCombinerFile(index) {
    const file = appState.combinerFiles[index];

    if (file.isTemporary && file.tempFilePath) {
        try {
            await window.nodeAPI?.fs?.promises?.unlink(file.tempFilePath);
        } catch (error) {
        }
    }

    appState.combinerFiles.splice(index, 1);
    updateCombinerFileList();
    updateCombinerFileStats();
    updateCombinerOutputFolderDisplay();
}

/**
 * Clear all files from the input list
 */
function clearFiles() {
    appState.files = [];
    appState.nonImageFiles = [];
    updateFileList();
    updateFileStats();
    updateOutputFolderDisplay();
    document.dispatchEvent(new CustomEvent('files-updated'));
    showToast(getToastMessage('filesCleared'), 'info');
}

async function clearCombinerFiles() {
    for (const file of appState.combinerFiles) {
        if (file.isTemporary && file.tempFilePath) {
            try {
                await window.nodeAPI?.fs?.promises?.unlink(file.tempFilePath);
                } catch (error) {
                }
        }
    }

    appState.combinerFiles = [];
    updateCombinerFileList();
    updateCombinerFileStats();
    updateCombinerOutputFolderDisplay();
    showToast(getToastMessage('filesCleared'), 'info');
}

/**
 * Update file statistics display (count and total size)
 */
function updateFileStats() {
    const imageCount = appState.files.length;
    const nonImageCount = appState.nonImageFiles.length;
    const count = imageCount + nonImageCount;
    
    const imageTotalSize = appState.files.reduce((sum, file) => sum + file.size, 0);
    const nonImageTotalSize = appState.nonImageFiles.reduce((sum, file) => sum + file.size, 0);
    const totalSize = imageTotalSize + nonImageTotalSize;

    if (elements.fileCount) {
        if (nonImageCount > 0) {
            elements.fileCount.textContent = `${count} (${imageCount} images, ${nonImageCount} other)`;
        } else {
            elements.fileCount.textContent = count.toString();
        }
    }

    if (elements.totalSize) {
        elements.totalSize.textContent = formatFileSize(totalSize);
    }
}

function updateCombinerFileStats() {
    const count = appState.combinerFiles.length;
    const totalSize = appState.combinerFiles.reduce((sum, file) => sum + file.size, 0);

    if (elements.combinerFileCount) {
        elements.combinerFileCount.textContent = count.toString();
    }

    if (elements.combinerTotalSize) {
        elements.combinerTotalSize.textContent = formatFileSize(totalSize);
    }
}

function updateOutputFolderUI() {
    const isCustomMode = appState.settings.outputMode === 'custom';
    elements.outputFolderSelection.style.display = isCustomMode ? 'block' : 'none';

    elements.outputModeSource.checked = appState.settings.outputMode === 'source';
    elements.outputModeCustom.checked = appState.settings.outputMode === 'custom';

    if (isCustomMode) {
        updateRecentFoldersUI();
    }
}

function updateCombinerOutputFolderUI() {
    const isCustomMode = appState.settings.combinerOutputMode === 'custom';
    elements.combinerOutputFolderSelection.style.display = isCustomMode ? 'block' : 'none';

    elements.combinerOutputModeSource.checked = appState.settings.combinerOutputMode === 'source';
    elements.combinerOutputModeCustom.checked = appState.settings.combinerOutputMode === 'custom';

    if (isCustomMode) {
        updateCombinerRecentFoldersUI();
    }
}

function updateOutputFolderDisplay() {
    if (!elements.outputFolderPath) return;

    let outputPath = '';

    if (appState.settings.outputMode === 'custom' && appState.settings.customOutputFolder) {
        outputPath = appState.settings.customOutputFolder;
    } else if (appState.files.length > 0) {
        const firstFile = appState.files[0];
        outputPath = firstFile.directory || window.nodeAPI?.os?.homedir();
    } else {
        const defaultText = typeof i18n !== 'undefined' ? i18n.t('optimizer.same_as_source') : 'Same as source';
        elements.outputFolderPath.textContent = defaultText;
        return;
    }

    if (appState.settings.createSubfolder && outputPath) {
        const subfolderName = appState.settings.subfolderName || 'optimized';
        const separator = outputPath.includes('\\') ? '\\' : '/';
        outputPath = outputPath.endsWith(separator) ? 
            outputPath + subfolderName : 
            outputPath + separator + subfolderName;
    }

    appState.outputFolder = outputPath;
    elements.outputFolderPath.textContent = outputPath;
}

function updateCombinerOutputFolderDisplay() {
    if (!elements.combinerOutputFolderPath) return;

    let outputPath = '';

    if (appState.settings.combinerOutputMode === 'custom' && appState.settings.combinerCustomOutputFolder) {
        outputPath = appState.settings.combinerCustomOutputFolder;
    } else if (appState.combinerFiles.length > 0) {
        const firstFile = appState.combinerFiles[0];
        outputPath = firstFile.directory || window.nodeAPI?.os?.homedir();
    } else {
        const defaultText = typeof i18n !== 'undefined' ? i18n.t('optimizer.same_as_source') : 'Same as source';
        elements.combinerOutputFolderPath.textContent = defaultText;
        return;
    }

    appState.combinerOutputFolder = outputPath;
    elements.combinerOutputFolderPath.textContent = outputPath;
}

async function browseForOutputFolder() {
    try {
        const result = await window.electronAPI?.browseForOutputFolder({
            title: typeof i18n !== 'undefined' ? i18n.t('common.select_output_folder') : 'Select Output Folder',
            defaultPath: appState.settings.customOutputFolder
        });

        if (result.success && !result.canceled) {
            appState.settings.customOutputFolder = result.folder;
            elements.outputFolderInput.value = result.folder;
            updateOutputFolderDisplay();
            addToRecentFolders(result.folder);
            showToast(getToastMessage('outputFolderSelected'), 'success');
        }
    } catch (error) {
        showToast(getToastMessage('outputFolderInvalid'), 'error');
    }
}

async function browseForCombinerOutputFolder() {
    try {
        const result = await window.electronAPI?.browseForOutputFolder({
            title: typeof i18n !== 'undefined' ? i18n.t('common.select_output_folder') : 'Select Output Folder',
            defaultPath: appState.settings.combinerCustomOutputFolder
        });

        if (result.success && !result.canceled) {
            appState.settings.combinerCustomOutputFolder = result.folder;
            elements.combinerOutputFolderInput.value = result.folder;
            updateCombinerOutputFolderDisplay();
            addToRecentFolders(result.folder);
            showToast(getToastMessage('outputFolderSelected'), 'success');
        }
    } catch (error) {
        showToast(getToastMessage('outputFolderInvalid'), 'error');
    }
}

/**
 * Initiates batch image processing with all enabled features
 */
async function startProcessing() {
    if (appState.files.length === 0) {
        showToast(getToastMessage('noImageFiles'), 'warning');
        return;
    }

    if (processingChain) {
        processingChain.updateAppSettings();
    }

    const finalOutputDir = await determineFinalOutputDirectory();
    if (!finalOutputDir) {
        showToast(getToastMessage('outputFolderInvalid'), 'error');
        return;
    }

    appState.processing = {
        isProcessing: true,
        currentFile: '',
        processed: 0,
        total: appState.files.length + appState.nonImageFiles.length,
        errors: [],
        startTime: Date.now(),
        cancelled: false,
        stage: 'preparing'
    };

    showFullscreenProcessing('processing');
    if (elements.startProcessingBtn) {
        elements.startProcessingBtn.disabled = true;
    }

    const timeUpdateInterval = setInterval(() => {
        if (appState.processing.isProcessing) {
            updateTimeDisplays();
        } else {
            clearInterval(timeUpdateInterval);
        }
    }, 1000);

    try {
        await createOutputDirectory(finalOutputDir);

        appState.processing.stage = 'analyzing';
        updateFullscreenProgress(5, 'analyzing', 0, appState.files.length);

        for (let i = 0; i < appState.files.length && !appState.processing.cancelled; i++) {
            const file = appState.files[i];
            file.counter = i + 1;

            appState.processing.currentFile = file.name;
            appState.processing.stage = 'processing';

            if (elements.fullscreenCurrentFile) {
                elements.fullscreenCurrentFile.textContent = file.name;
            }

            const basePercentage = (i / appState.files.length) * 90;
            updateFullscreenProgress(basePercentage + 10, 'processing', i, appState.files.length);

            try {
                await processImage(file, finalOutputDir);
                appState.processing.processed++;

                updateTimeDisplays();
            } catch (error) {
                appState.processing.errors.push({
                    file: file.name,
                    error: error.message
                });
            }

            const percentage = ((i + 1) / appState.files.length) * 90 + 10;
            updateFullscreenProgress(percentage, 'processing', appState.processing.processed, appState.files.length);
        }

        if (!appState.processing.cancelled && appState.settings.copyNonImages && appState.nonImageFiles.length > 0) {
            appState.processing.stage = 'copying-files';
            updateFullscreenProgress(95, 'copying-files', appState.processing.processed, appState.files.length);
            
            for (let i = 0; i < appState.nonImageFiles.length && !appState.processing.cancelled; i++) {
                const file = appState.nonImageFiles[i];
                try {
                    const outputPath = generateNonImageOutputPath(file, finalOutputDir);
                    
                    if (elements.fullscreenCurrentFile) {
                        elements.fullscreenCurrentFile.textContent = `Copying: ${file.name}`;
                    }
                    
                    const result = await window.electronAPI.copyFile(file.path, outputPath);
                    if (!result.success) {
                        appState.processing.errors.push({
                            file: file.name,
                            error: result.error || 'Failed to copy file'
                        });
                    }
                } catch (error) {
                    appState.processing.errors.push({
                        file: file.name,
                        error: error.message
                    });
                }
            }
        }

        if (!appState.processing.cancelled) {
            appState.processing.stage = 'finalizing';
            updateFullscreenProgress(100, 'finalizing', appState.processing.processed, appState.files.length);

            setTimeout(() => {
                hideFullscreenProcessing();
                showProcessingResults();
            }, 1000);
        }

    } catch (error) {
        showToast(`${getToastMessage('processingFailed')}: ${error.message}`, 'error');
        hideFullscreenProcessing();
    } finally {
        appState.processing.isProcessing = false;
        if (elements.startProcessingBtn) {
            elements.startProcessingBtn.disabled = false;
        }
        clearInterval(timeUpdateInterval);
    }
}

async function startCombining() {
    
    if (appState.combinerFiles.length === 0) {
        showToast(getToastMessage('noImageFiles'), 'warning');
        return;
    }

    const finalOutputDir = await determineFinalCombinerOutputDirectory();
    if (!finalOutputDir) {
        showToast(getToastMessage('outputFolderInvalid'), 'error');
        return;
    }

    appState.combining = {
        isCombining: true,
        progress: 0,
        status: typeof i18n !== 'undefined' ? i18n.t('common.starting') : 'Starting...',
        startTime: Date.now(),
        cancelled: false,
        stage: 'loading'
    };

    showFullscreenProcessing('combining');
    elements.startCombiningBtn.disabled = true;

    const timeUpdateInterval = setInterval(() => {
        if (appState.combining.isCombining) {
            updateTimeDisplays();
        } else {
            clearInterval(timeUpdateInterval);
        }
    }, 1000);

    try {
        await createOutputDirectory(finalOutputDir);
        appState.combining.stage = 'loading';
        updateFullscreenProgress(10, 'loading', 0, 0);

        const images = [];
        const tempFilesToCleanup = [];
        

        for (let i = 0; i < appState.combinerFiles.length && !appState.combining.cancelled; i++) {
            const file = appState.combinerFiles[i];
            const fileProgress = 10 + (i / appState.combinerFiles.length) * 30;

            if (elements.fullscreenCurrentFile) {
                elements.fullscreenCurrentFile.textContent = file.name;
            }

            let isPDFFile = file.isPDF;
            if (!isPDFFile && file.buffer && file.buffer.byteLength > 4) {
                const header = new Uint8Array(file.buffer.slice(0, 4));
                isPDFFile = (header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46);
            }
            
            if (isPDFFile) {
                appState.combining.stage = 'extracting';
                updateFullscreenProgress(fileProgress, 'extracting', i, appState.combinerFiles.length);
                
                try {
                    const pdfImages = await extractPDFPages(file);
                    images.push(...pdfImages);
                    showToast(getToastMessage('pdfPagesExtracted'), 'success');
                } catch (error) {
                    showToast(`${getToastMessage('pdfExtractionFailed')} ${file.name}: ${error.message}`, 'error');
                }
            } else {
                appState.combining.stage = 'loading';
                updateFullscreenProgress(fileProgress, 'loading', i, appState.combinerFiles.length);
                

                if (file.buffer) {
                    images.push({
                        buffer: file.buffer,
                        name: file.name
                    });
                } else {
                    throw new Error(`${typeof i18n !== 'undefined' ? i18n.t('error.no_buffer_available') : 'No buffer available for file'}: ${file.name}`);
                }
            }
        }

        if (images.length === 0 || appState.combining.cancelled) {
            if (!appState.combining.cancelled) {
                throw new Error(typeof i18n !== 'undefined' ? i18n.t('error.no_images_to_combine') : 'No valid images to combine');
            }
            return;
        }

        appState.combining.stage = 'analyzing';
        updateFullscreenProgress(50, 'analyzing', 0, 0);

        appState.combining.stage = 'scaling';
        updateFullscreenProgress(60, 'scaling', 0, 0);

        appState.combining.stage = 'arranging';
        updateFullscreenProgress(70, 'arranging', 0, 0);


        const combinedImage = await combineImages(images);

        appState.combining.stage = 'compositing';
        updateFullscreenProgress(85, 'compositing', 0, 0);

        appState.combining.stage = 'saving';
        updateFullscreenProgress(95, 'saving', 0, 0);

        const outputPath = await saveCombinedImage(combinedImage, finalOutputDir);

        for (const file of appState.combinerFiles) {
            if (file.isTemporary && file.tempFilePath) {
                try {
                    await window.nodeAPI?.fs?.promises?.unlink(file.tempFilePath);
                        } catch (error) {
                        }
            }
        }

        updateFullscreenProgress(100, 'saving', 0, 0);

        setTimeout(() => {
            hideFullscreenProcessing();
            showCombinerResults(outputPath);
        }, 1000);

    } catch (error) {
        showToast(`${getToastMessage('combiningFailed')}: ${error.message}`, 'error');
        hideFullscreenProcessing();
    } finally {
        appState.combining.isCombining = false;
        elements.startCombiningBtn.disabled = false;
        clearInterval(timeUpdateInterval);
    }
}

async function extractPDFPages(pdfFile) {
    try {
        let filePath = pdfFile.path;
        let isTemporary = false;
        
        if (!filePath && pdfFile.buffer) {
            const timestamp = Date.now();
            const tempFileName = `temp_pdf_${timestamp}.pdf`;
            
            const tempResult = await window.electronAPI.writeTempFile(tempFileName, new Uint8Array(pdfFile.buffer));
            if (!tempResult.success) {
                throw new Error(`Failed to create temporary PDF file: ${tempResult.error}`);
            }
            
            filePath = tempResult.filePath;
            isTemporary = true;
        }
        
        if (!filePath) {
            throw new Error(typeof i18n !== 'undefined' ? i18n.t('error.pdf_required') : 'PDF file path is required for extraction');
        }

        const pdfData = { filePath: filePath };
        const result = await window.electronAPI.extractPdfPages(pdfData);
        
        if (!result.success) {
            throw new Error(result.error);
        }

        const extractedImages = result.images.map(img => ({
            buffer: img.buffer,
            name: img.name,
            width: img.width,
            height: img.height
        }));
        
        if (isTemporary && filePath) {
            try {
                await window.electronAPI.deleteFile(filePath);
            } catch (cleanupError) {
            }
        }
        
        return extractedImages;

    } catch (error) {
        if (isTemporary && filePath) {
            try {
                await window.electronAPI.deleteFile(filePath);
            } catch (cleanupError) {
            }
        }
        throw new Error(`${typeof i18n !== 'undefined' ? i18n.t('error.pdf_extraction_failed') : 'PDF extraction failed'}: ${error.message}`);
    }
}

async function combineImages(images) {
    if (images.length === 0) {
        throw new Error(typeof i18n !== 'undefined' ? i18n.t('error.no_images') : 'No images to combine');
    }

    const files = images.map(img => ({
        buffer: img.buffer
    }));

    const settings = {
        alignment: appState.settings.combinerAlignment,
        spacing: appState.settings.combinerSpacing,
        maxWidth: appState.settings.combinerMaxWidth,
        maxHeight: appState.settings.combinerMaxHeight,
        backgroundColor: appState.settings.combinerBackgroundColor,
        format: appState.settings.combinerOutputFormat,
        quality: appState.settings.combinerQuality
    };

    const combineData = { files, settings };
    const result = await window.electronAPI.combineImages(combineData);
    
    if (!result.success) {
        throw new Error(result.error);
    }

    return {
        buffer: result.buffer,
        metadata: result.metadata,
        format: result.format
    };
}

async function saveCombinedImage(combineResult, outputDir) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const format = combineResult.format;
    const filename = `combined-${timestamp}.${format}`;
    const outputPath = outputDir + (outputDir.endsWith('/') || outputDir.endsWith('\\') ? '' : '/') + filename;

    await window.electronAPI.createOutputDirectory(outputPath.substring(0, outputPath.lastIndexOf('/') || outputPath.lastIndexOf('\\')));

    const uint8Array = new Uint8Array(combineResult.buffer);
    await window.electronAPI.writeFile(outputPath, uint8Array);

    return outputPath;
}

/**
 * Processes an image into multiple resolutions based on enabled presets
 * @param {Object} image - Sharp image instance
 * @param {Object} file - File information object
 * @param {string} outputDir - Output directory path
 * @param {string} format - Output image format
 * @param {Object} options - Sharp format options
 */

function showCombinerResults(outputPath) {
    elements.combinerResults.style.display = 'block';

    if (!elements.combinerResultsSummary) return;

    const filename = window.nodeAPI?.path?.basename(outputPath);
    const summaryHTML = `
        <div class="result-item success">
            <i class="fas fa-check-circle"></i>
            <span>${typeof i18n !== 'undefined' ? i18n.t('results.successfully_combined') : 'Successfully combined'} ${appState.combinerFiles.length} ${typeof i18n !== 'undefined' ? i18n.t('common.files') : 'files'} ${typeof i18n !== 'undefined' ? i18n.t('results.into') : 'into'} ${filename}</span>
        </div>
        <div class="result-item info">
            <i class="fas fa-folder"></i>
            <span>${typeof i18n !== 'undefined' ? i18n.t('results.saved_to') : 'Saved to'}: ${outputPath}</span>
        </div>
    `;

    elements.combinerResultsSummary.innerHTML = summaryHTML;
    showToast(getToastMessage('combiningComplete'), 'success');
}

async function determineFinalOutputDirectory() {
    let outputDir;

    if (appState.settings.outputMode === 'custom' && appState.settings.customOutputFolder) {
        outputDir = appState.settings.customOutputFolder;
    } else if (appState.files.length > 0) {
        const firstFile = appState.files[0];
        outputDir = firstFile.directory || await getDefaultDownloadsFolder();
    } else {
        return null;
    }

    if (appState.settings.createSubfolder) {
        outputDir = window.nodeAPI?.path?.join(outputDir, appState.settings.subfolderName) || `${outputDir}/${appState.settings.subfolderName}`;
    }

    return outputDir;
}

/**
 * Get default Downloads folder path
 * @returns {Promise<string>} Downloads folder path
 */
async function getDefaultDownloadsFolder() {
    try {
        const homedir = window.nodeAPI?.os?.homedir() || '';
        return window.nodeAPI?.path?.join(homedir, 'Downloads') || `${homedir}/Downloads`;
    } catch (error) {
        return './Downloads';
    }
}

async function determineFinalCombinerOutputDirectory() {
    let outputDir;

    if (appState.settings.combinerOutputMode === 'custom' && appState.settings.combinerCustomOutputFolder) {
        outputDir = appState.settings.combinerCustomOutputFolder;
    } else if (appState.combinerFiles.length > 0) {
        const firstFile = appState.combinerFiles[0];
        outputDir = firstFile.directory || window.nodeAPI?.os?.homedir();
    } else {
        return null;
    }

    return outputDir;
}

/**
 * Processes a single image file using IPC communication with main process
 * @param {Object} file - File object with buffer data
 * @param {string} outputDir - Output directory path
 * @returns {Promise<string>} Path to processed image
 */
async function processImage(file, outputDir) {
    const outputPath = generateOutputPath(file, outputDir);

    try {
        if (!file.buffer) {
            throw new Error(typeof i18n !== 'undefined' ? i18n.t('error.no_valid_source') : 'No valid file source found');
        }

        const fileData = {
            buffer: file.buffer instanceof ArrayBuffer ? new Uint8Array(file.buffer) : file.buffer,
            settings: appState.settings,
            featureState: featureState,
            counter: file.counter,
            originalPath: file.path,
            processingChain: appState.processingChain.isEnabled ? {
                steps: appState.processingChain.steps.map(step => ({
                    ...step,
                    config: appState.processingChain.stepConfigs.get(step.id) || step.config
                })),
                stepConfigs: Object.fromEntries(appState.processingChain.stepConfigs)
            } : null
        };

        const result = await window.electronAPI.processImageSharp(fileData);
        
        if (!result.success) {
            throw new Error(result.error);
        }

        const processedBuffer = result.buffer;
        
        let finalOutputPath = outputPath;
        if (result.suggestedFilename) {
            const dir = outputPath.substring(0, outputPath.lastIndexOf('/') !== -1 ? outputPath.lastIndexOf('/') : outputPath.lastIndexOf('\\'));
            const separator = outputPath.includes('\\') ? '\\' : '/';
            finalOutputPath = dir + separator + result.suggestedFilename;
        }
        
        await window.electronAPI.createOutputDirectory(finalOutputPath.substring(0, finalOutputPath.lastIndexOf('/') || finalOutputPath.lastIndexOf('\\')));
        
        const uint8Array = new Uint8Array(processedBuffer);
        await window.electronAPI.writeFile(finalOutputPath, uint8Array);
        
        return finalOutputPath;
        
    } catch (error) {
        throw new Error(`${typeof i18n !== 'undefined' ? i18n.t('error.cannot_process') : 'Cannot process'} ${file.name}: ${error.message}`);
    }
}


function generateOutputPath(file, outputDir) {
    let filename = file.name;

    if (appState.settings.enableBatchRename && appState.settings.namePattern) {
        filename = applyNamePattern(file, appState.processing.processed + 1);
    }

    if (appState.settings.changeCase) {
        filename = applyCaseChange(filename, appState.settings.letterCase);
    }

    if (appState.settings.changeFormat) {
        const nameWithoutExt = filename.substring(0, filename.lastIndexOf('.')) || filename;
        filename = `${nameWithoutExt}.${appState.settings.outputFormat}`;
    }

    let outputPath;
    if (appState.settings.preserveStructure && file.directory) {
        const basePath = appState.files.length > 0 && appState.files[0].directory ?
                          appState.files[0].directory : '';
        const relativePath = file.directory.replace(basePath, '').replace(/^[\/\\]/, '');
        outputPath = outputDir + (outputDir.endsWith('/') || outputDir.endsWith('\\') ? '' : '/') + 
                    (relativePath ? relativePath + '/' : '') + filename;
    } else {
        outputPath = outputDir + (outputDir.endsWith('/') || outputDir.endsWith('\\') ? '' : '/') + filename;
    }

    return outputPath;
}

/**
 * Generate output path for non-image files
 * @param {Object} file - Non-image file info
 * @param {string} outputDir - Output directory
 * @returns {string} Generated output path
 */
function generateNonImageOutputPath(file, outputDir) {
    let filename = file.name;

    if (appState.settings.enableBatchRename && appState.settings.namePattern) {
        const counter = appState.processing.processed + appState.nonImageFiles.indexOf(file) + 1;
        const originalName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        const extension = file.name.substring(file.name.lastIndexOf('.')) || '';
        
        let pattern = appState.settings.namePattern;
        pattern = pattern.replace(/{original_name}/g, originalName);
        pattern = pattern.replace(/{counter}/g, counter.toString().padStart(3, '0'));
        pattern = pattern.replace(/{date}/g, new Date().toISOString().split('T')[0]);
        pattern = pattern.replace(/{time}/g, new Date().toTimeString().split(' ')[0].replace(/:/g, '-'));
        
        filename = pattern + extension;
    }

    if (appState.settings.changeCase) {
        filename = applyCaseChange(filename, appState.settings.letterCase);
    }

    let outputPath;
    if (appState.settings.preserveStructure && file.directory) {
        const relativePath = file.relativePath || '';
        const pathParts = relativePath.split(/[\/\\]/);
        if (pathParts.length > 1) {
            pathParts.pop();
            const relativeDir = pathParts.join('/');
            outputPath = outputDir + (outputDir.endsWith('/') || outputDir.endsWith('\\') ? '' : '/') + 
                        (relativeDir ? relativeDir + '/' : '') + filename;
        } else {
            outputPath = outputDir + (outputDir.endsWith('/') || outputDir.endsWith('\\') ? '' : '/') + filename;
        }
    } else {
        outputPath = outputDir + (outputDir.endsWith('/') || outputDir.endsWith('\\') ? '' : '/') + filename;
    }

    return outputPath;
}

function applyNamePattern(file, counter) {
    let pattern = appState.settings.namePattern;
    const originalName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
    const lastDotIndex = file.name.lastIndexOf('.');
    const ext = lastDotIndex !== -1 ? file.name.substring(lastDotIndex) : '';

    pattern = pattern.replace(/{counter}/g, counter.toString().padStart(3, '0'));
    pattern = pattern.replace(/{original}/g, originalName);
    pattern = pattern.replace(/{date}/g, new Date().toISOString().split('T')[0]);
    pattern = pattern.replace(/{time}/g, new Date().toTimeString().split(' ')[0].replace(/:/g, '-'));

    return pattern + ext;
}

function applyCaseChange(filename, caseType) {
    const lastDotIndex = filename.lastIndexOf('.');
    const name = lastDotIndex !== -1 ? filename.substring(0, lastDotIndex) : filename;
    const ext = lastDotIndex !== -1 ? filename.substring(lastDotIndex) : '';

    switch (caseType) {
        case 'lowercase':
            return (name + ext).toLowerCase();
        case 'uppercase':
            return (name + ext).toUpperCase();
        case 'name-lowercase':
            return name.toLowerCase() + ext;
        case 'name-uppercase':
            return name.toUpperCase() + ext;
        case 'ext-lowercase':
            return name + ext.toLowerCase();
        case 'ext-uppercase':
            return name + ext.toUpperCase();
        default:
            return filename;
    }
}

async function createOutputDirectory(outputDir) {
    try {
        const result = await window.electronAPI?.createOutputDirectory(outputDir);
        if (!result.success) {
            throw new Error(result.error);
        }
        appState.outputFolder = outputDir;
        showToast(getToastMessage('outputFolderCreated'), 'success');
    } catch (error) {
        throw new Error(`${typeof i18n !== 'undefined' ? i18n.t('error.create_directory_failed') : 'Failed to create output directory'}: ${error.message}`);
    }
}

function updateProcessingProgress(currentFile, current, total) {
    const percentage = Math.floor((current / total) * 100);

    if (elements.progressFill) {
        elements.progressFill.style.width = `${percentage}%`;
    }

    if (elements.progressText) {
        elements.progressText.textContent = `${typeof i18n !== 'undefined' ? i18n.t('optimizer.processing_status') : 'Processing'} ${current + 1} ${typeof i18n !== 'undefined' ? i18n.t('common.of') : 'of'} ${total}`;
    }

    if (elements.progressPercentage) {
        elements.progressPercentage.textContent = `${percentage}%`;
    }

    if (elements.currentFile) {
        elements.currentFile.textContent = currentFile;
    }

    appState.processing.currentFile = currentFile;
}

function updateProcessingStats() {
    if (elements.processedCount) {
        elements.processedCount.textContent = appState.processing.processed.toString();
    }

    if (elements.remainingCount) {
        elements.remainingCount.textContent =
            (appState.processing.total - appState.processing.processed).toString();
    }

    if (elements.errorCount) {
        elements.errorCount.textContent = appState.processing.errors.length.toString();
    }
}

function showProcessingResults() {
    elements.processingResults.style.display = 'block';

    if (!elements.resultsSummary) return;

    const { processed, total, errors } = appState.processing;
    const successCount = processed - errors.length;

    let outputPath = '';
    if (appState.settings.outputMode === 'custom' && appState.settings.customOutputFolder) {
        outputPath = appState.settings.customOutputFolder;
    } else if (appState.settings.useSourceFolder || appState.files.length > 0) {
        if (appState.settings.useSourceFolder) {
            outputPath = typeof i18n !== 'undefined' ? i18n.t('optimizer.same_as_source') : 'Same as source folder';
        } else {
            const firstFile = appState.files[0];
            outputPath = firstFile.directory || (typeof i18n !== 'undefined' ? i18n.t('optimizer.default_folder') : 'Default folder');
        }
    }
    
    if (appState.settings.createSubfolder && outputPath) {
        const subfolderName = appState.settings.subfolderName || 'optimized';
        if (outputPath === 'Same as source folder') {
            outputPath = `Same as source folder\\${subfolderName}`;
        } else {
            const separator = outputPath.includes('\\') ? '\\' : '/';
            outputPath = outputPath.endsWith(separator) ? 
                outputPath + subfolderName : 
                outputPath + separator + subfolderName;
        }
    }
    
    const summaryHTML = `
        <div class="result-item success">
            <i class="fas fa-check-circle"></i>
            <span>${typeof i18n !== 'undefined' ? i18n.t('results.successfully_processed') : 'Successfully processed'} ${successCount} ${typeof i18n !== 'undefined' ? i18n.t('common.of') : 'of'} ${total} ${typeof i18n !== 'undefined' ? i18n.t('common.images') : 'images'}</span>
        </div>
        ${outputPath ? `
            <div class="result-item info">
                <i class="fas fa-folder"></i>
                <span>${typeof i18n !== 'undefined' ? i18n.t('results.saved_to') : 'Saved to'}: ${outputPath}</span>
            </div>
        ` : ''}
        ${errors.length > 0 ? `
            <div class="result-item error">
                <i class="fas fa-exclamation-circle"></i>
                <span>${errors.length} images failed to process</span>
            </div>
        ` : ''}
        ${errors.map(error => `
            <div class="result-item error">
                <i class="fas fa-file-image"></i>
                <span>${error.file}: ${error.error}</span>
            </div>
        `).join('')}
    `;

    elements.resultsSummary.innerHTML = summaryHTML;

    showToast(`${getToastMessage('processingComplete')} ${successCount}/${total} ${typeof i18n !== 'undefined' ? i18n.t('results.images_processed_successfully') : 'images processed successfully'}`,
        errors.length > 0 ? 'warning' : 'success');
}

function updateUI() {
    updateFileList();
    updateCombinerFileList();
    updateFileStats();
    updateCombinerFileStats();
    updateOutputFolderUI();
    updateCombinerOutputFolderUI();
    updateOutputFolderDisplay();
    updateCombinerOutputFolderDisplay();

    Object.keys(appState.settings).forEach(key => {
        const element = elements[key];
        if (element) {
            if (element.type === 'checkbox') {
                element.checked = appState.settings[key];
            } else if (element.type === 'radio') {
                element.checked = appState.settings[key] === element.value;
            } else if (element.type === 'range') {
                element.value = appState.settings[key];
            } else {
                element.value = appState.settings[key];
            }
        }
    });

    if (elements.subfolderNameGroup) {
        elements.subfolderNameGroup.style.display = appState.settings.createSubfolder ? 'block' : 'none';
    }

    if (elements.cropSettings) {
        elements.cropSettings.style.display = appState.settings.enableCrop ? 'block' : 'none';
    }

    if (elements.cropDimensions) {
        elements.cropDimensions.style.display = appState.settings.cropMode === 'custom' ? 'flex' : 'none';
    }

    if (elements.rotateSettings) {
        elements.rotateSettings.style.display = appState.settings.enableRotate ? 'block' : 'none';
    }

    if (elements.adjustmentSettings) {
        elements.adjustmentSettings.style.display = appState.settings.enableAdjustments ? 'block' : 'none';
    }

    if (elements.filterSettings) {
        elements.filterSettings.style.display = appState.settings.enableFilters ? 'block' : 'none';
    }

    if (elements.compressionValue) {
        elements.compressionValue.textContent = appState.settings.compressionQuality;
    }
    if (elements.opacityValue) {
        elements.opacityValue.textContent = appState.settings.watermarkOpacity + '%';
    }
    if (elements.sizeValue) {
        elements.sizeValue.textContent = appState.settings.watermarkSize + '%';
    }
    if (elements.combinerSpacingValue) {
        elements.combinerSpacingValue.textContent = appState.settings.combinerSpacing + 'px';
    }
    if (elements.combinerQualityValue) {
        elements.combinerQualityValue.textContent = appState.settings.combinerQuality;
    }
    if (elements.brightnessValue) {
        elements.brightnessValue.textContent = appState.settings.brightness;
    }
    if (elements.contrastValue) {
        elements.contrastValue.textContent = appState.settings.contrast;
    }
    if (elements.saturationValue) {
        elements.saturationValue.textContent = appState.settings.saturation;
    }
    if (elements.filterStrengthValue) {
        elements.filterStrengthValue.textContent = appState.settings.filterStrength;
    }

    if (elements.outputFolderInput && appState.settings.customOutputFolder) {
        elements.outputFolderInput.value = appState.settings.customOutputFolder;
    }

    if (elements.combinerOutputFolderInput && appState.settings.combinerCustomOutputFolder) {
        elements.combinerOutputFolderInput.value = appState.settings.combinerCustomOutputFolder;
    }

    if (elements.compressionValue) {
        elements.compressionValue.textContent = appState.settings.compressionQuality;
    }

    if (elements.opacityValue) {
        elements.opacityValue.textContent = appState.settings.watermarkOpacity + '%';
    }

    if (elements.sizeValue) {
        elements.sizeValue.textContent = appState.settings.watermarkSize + '%';
    }

    if (elements.combinerSpacingValue) {
        elements.combinerSpacingValue.textContent = appState.settings.combinerSpacing + 'px';
    }

    if (elements.combinerQualityValue) {
        elements.combinerQualityValue.textContent = appState.settings.combinerQuality;
    }

    if (elements.watermarkFile && appState.settings.watermarkFile) {
        const filename = window.nodeAPI?.path?.basename(appState.settings.watermarkFile);
        elements.watermarkFile.value = filename;
    }
}

async function selectWatermark() {
    try {
        const result = await window.electronAPI?.selectWatermark();
        if (result.success && !result.canceled) {
            appState.settings.watermarkFile = result.path;
            if (elements.watermarkFile) {
                elements.watermarkFile.value = result.name;
            }
            showToast(getToastMessage('watermarkSelected'), 'success');
        }
    } catch (error) {
        showToast(getToastMessage('failedToSelectWatermark'), 'error');
    }
}

async function openOutputFolder() {
    const outputDir = await determineFinalOutputDirectory();
    if (!outputDir) {
        showToast(getToastMessage('noOutputFolder'), 'warning');
        return;
    }

    try {
        await window.electronAPI?.openFolder(outputDir);
    } catch (error) {
        showToast(getToastMessage('failedToOpenFolder'), 'error');
    }
}

async function openCombinerOutputFolder() {
    const outputDir = await determineFinalCombinerOutputDirectory();
    if (!outputDir) {
        showToast(getToastMessage('noOutputFolder'), 'warning');
        return;
    }

    try {
        await window.electronAPI?.openFolder(outputDir);
    } catch (error) {
        showToast(getToastMessage('failedToOpenFolder'), 'error');
    }
}

async function loadAppVersion() {
    try {
        const result = await window.electronAPI?.getAppVersion();
        if (result.success && elements.currentVersion) {
            elements.currentVersion.textContent = result.version;
        }
    } catch (error) {
    }
}

async function checkForUpdates() {
    try {
        appState.updateInfo.checking = true;
        updateUpdateStatus();

        await window.electronAPI?.checkForUpdates();
    } catch (error) {
        appState.updateInfo = {
            checking: false,
            available: false,
            downloading: false,
            downloaded: false,
            error: error
        };
        updateUpdateStatus();
    }
}

async function downloadUpdate() {
    try {
        appState.updateInfo.downloading = true;
        updateInstallButton();
        elements.downloadProgress.style.display = 'block';

        await window.electronAPI?.downloadUpdate();
    } catch (error) {
        appState.updateInfo.downloading = false;
        updateInstallButton();
    }
}

async function installUpdate() {
    try {
        await window.electronAPI?.installUpdate();
    } catch (error) {
        showToast(getToastMessage('failedToInstallUpdate'), 'error');
    }
}

function showUpdateModal(info) {
    if (!elements.updateModal) return;

    if (elements.modalCurrentVersion && elements.currentVersion) {
        elements.modalCurrentVersion.textContent = elements.currentVersion.textContent;
    }

    if (elements.modalNewVersion && info.version) {
        elements.modalNewVersion.textContent = info.version;
    }

    if (elements.releaseNotesContent && info.releaseNotes) {
        elements.releaseNotesContent.innerHTML = info.releaseNotes.replace(/\n/g, '<br>');
    }

    elements.downloadProgress.style.display = 'none';
    updateInstallButton();
    elements.updateModal.style.display = 'block';
}

function hideUpdateModal() {
    if (elements.updateModal) {
        elements.updateModal.style.display = 'none';
    }
}

function updateDownloadProgress(progressObj) {
    if (elements.downloadPercentage) {
        elements.downloadPercentage.textContent = `${Math.round(progressObj.percent)}%`;
    }

    if (elements.downloadProgressFill) {
        elements.downloadProgressFill.style.width = `${progressObj.percent}%`;
    }
}

function updateInstallButton() {
    if (!elements.installUpdateBtn) return;

    const button = elements.installUpdateBtn;
    const icon = button.querySelector('i');
    const text = button.querySelector('span');

    if (appState.updateInfo.downloading) {
        button.disabled = true;
        icon.className = 'fas fa-spinner fa-spin';
        text.textContent = typeof i18n !== 'undefined' ? i18n.t('updater.downloading') : 'Downloading...';
    } else if (appState.updateInfo.downloaded) {
        button.disabled = false;
        icon.className = 'fas fa-rocket';
        text.textContent = typeof i18n !== 'undefined' ? i18n.t('updater.install_now') : 'Install Now';
    } else {
        button.disabled = false;
        icon.className = 'fas fa-download';
        text.textContent = typeof i18n !== 'undefined' ? i18n.t('updater.install_now') : 'Install Now';
    }
}

function updateUpdateStatus() {
    if (!elements.updateStatus) return;

    let statusHTML = '';

    if (appState.updateInfo.checking) {
        statusHTML = `
            <div class="update-status-item info">
                <i class="fas fa-spinner fa-spin"></i>
                <span>${typeof i18n !== 'undefined' ? i18n.t('updater.checking') : 'Checking for updates...'}</span>
            </div>
        `;
    } else if (appState.updateInfo.available) {
        statusHTML = `
            <div class="update-status-item success">
                <i class="fas fa-download"></i>
                <span>${typeof i18n !== 'undefined' ? i18n.t('updater.available') : 'Update Available'}</span>
            </div>
        `;
    } else if (appState.updateInfo.error) {
        statusHTML = `
            <div class="update-status-item error">
                <i class="fas fa-exclamation-circle"></i>
                <span>${typeof i18n !== 'undefined' ? i18n.t('updater.error') : 'Update failed'}</span>
            </div>
        `;
    } else {
        statusHTML = `
            <div class="update-status-item">
                <i class="fas fa-check-circle"></i>
                <span>${typeof i18n !== 'undefined' ? i18n.t('updater.not_available') : 'You are using the latest version'}</span>
            </div>
        `;
    }

    elements.updateStatus.innerHTML = statusHTML;
}

function loadSettings() {
    try {
        const saved = localStorage.getItem('imageOptimizerSettings');
        if (saved) {
            const settings = JSON.parse(saved);
            appState.settings = { ...appState.settings, ...settings };
        }
    } catch (error) {
    }
}

function saveSettings() {
    try {
        localStorage.setItem('imageOptimizerSettings', JSON.stringify(appState.settings));
    } catch (error) {
    }
}

setInterval(saveSettings, 5000);

/**
 * Checks if a file is a supported image format
 * @param {string} filename - The filename to check
 * @returns {boolean} True if the file is a supported image format
 */
function isImageFile(filename) {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.tiff', '.tif', '.gif', '.avif', '.svg'];
    const ext = filename.substring(filename.lastIndexOf('.')).toLowerCase();
    return imageExtensions.includes(ext);
}

/**
 * Checks if a file is a PDF
 * @param {string} filename - The filename to check
 * @returns {boolean} True if the file is a PDF
 */
function isPDFFile(filename) {
    const ext = filename.substring(filename.lastIndexOf('.')).toLowerCase();
    return ext === '.pdf';
}

/**
 * Get appropriate icon class for file extension
 * @param {string} extension - File extension
 * @returns {string} FontAwesome icon class
 */
function getFileIcon(extension) {
    const iconMap = {
        '.jpg': 'fa-file-image',
        '.jpeg': 'fa-file-image',
        '.png': 'fa-file-image',
        '.webp': 'fa-file-image',
        '.tiff': 'fa-file-image',
        '.tif': 'fa-file-image',
        '.gif': 'fa-file-image',
        '.avif': 'fa-file-image',
        '.svg': 'fa-file-code',
        '.pdf': 'fa-file-pdf'
    };
    return iconMap[extension] || 'fa-file';
}

/**
 * Formats file size in human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size (e.g., "1.5 MB")
 */
function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Validates if a string is a valid hex color
 * @param {string} color - Color string to validate
 * @returns {boolean} True if valid hex color format
 */
function isValidColor(color) {
    const colorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return colorRegex.test(color);
}

/**
 * Add folder to recent folders list
 * @param {string} folder - Folder path to add
 */
function addToRecentFolders(folder) {
    if (!folder || !appState.settings.recentFolders) return;

    const recentFolders = appState.settings.recentFolders.filter(f => f !== folder);
    recentFolders.unshift(folder);

    if (recentFolders.length > 5) {
        recentFolders.length = 5;
    }

    appState.settings.recentFolders = recentFolders;
    localStorage.setItem('appSettings', JSON.stringify(appState.settings));

    updateRecentFoldersUI();
    updateCombinerRecentFoldersUI();
}

function updateRecentFoldersUI() {
    const recentFoldersDiv = document.getElementById('recent-folders');
    const recentFoldersSelect = document.getElementById('recent-folders-select');

    if (!recentFoldersDiv || !recentFoldersSelect) return;

    if (appState.settings.recentFolders && appState.settings.recentFolders.length > 0) {
        recentFoldersDiv.style.display = 'block';

        recentFoldersSelect.innerHTML = `<option value="" data-i18n="optimizer.select_recent">${i18n.t('optimizer.select_recent')}</option>`;

        appState.settings.recentFolders.forEach(folder => {
            const option = document.createElement('option');
            option.value = folder;
            option.textContent = folder;
            recentFoldersSelect.appendChild(option);
        })
    } else {
        recentFoldersDiv.style.display = 'none';
    }
}

function updateCombinerRecentFoldersUI() {
    const recentFoldersDiv = document.getElementById('combiner-recent-folders');
    const recentFoldersSelect = document.getElementById('combiner-recent-folders-select');

    if (!recentFoldersDiv || !recentFoldersSelect) return;

    if (appState.settings.recentFolders && appState.settings.recentFolders.length > 0) {
        recentFoldersDiv.style.display = 'block';

        recentFoldersSelect.innerHTML = `<option value="" data-i18n="optimizer.select_recent">${i18n.t('optimizer.select_recent')}</option>`;

        appState.settings.recentFolders.forEach(folder => {
            const option = document.createElement('option');
            option.value = folder;
            option.textContent = folder;
            recentFoldersSelect.appendChild(option);
        })
    } else {
        recentFoldersDiv.style.display = 'none';
    }
}

function getToastMessage(key) {
    if (typeof i18n !== 'undefined') {
        const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
        return i18n.t(`toast.${snakeKey}`);
    }

    const fallbackMessages = {
        filesAdded: 'files added',
        noImageFiles: 'No image files found',
        processingFiles: 'Processing files...',
        outputFolderSelected: 'Output folder selected',
        outputFolderCreated: 'Output folder created',
        outputFolderInvalid: 'Invalid output folder',
        watermarkSelected: 'Watermark selected',
        processingComplete: 'Processing complete!',
        filesCleared: 'All files cleared',
        combiningComplete: 'Images combined successfully!',
        pdfPagesExtracted: 'PDF pages extracted',
        updateChecking: 'Checking for updates...',
        updateAvailable: 'Update available!',
        updateNotAvailable: 'No updates available',
        updateDownloaded: 'Update ready to install',
        updateError: 'Update check failed',
        processingCancelled: 'Processing cancelled',
        combiningCancelled: 'Combining cancelled',
        failedToSelectImages: 'Failed to select images',
        failedToSelectFiles: 'Failed to select files',
        failedToProcessFiles: 'Failed to process selected files',
        noValidFiles: 'No valid files found',
        processingFailed: 'Processing failed',
        combiningFailed: 'Combining failed',
        pdfExtractionFailed: 'PDF extraction failed',
        failedToSelectWatermark: 'Failed to select watermark',
        noOutputFolder: 'No output folder determined',
        failedToOpenFolder: 'Failed to open output folder',
        failedToInstallUpdate: 'Failed to install update'
    };

    return fallbackMessages[key] || key;
}

/**
 * Display toast notification to user
 * @param {string} message - Message to display
 * @param {string} type - Toast type (info, success, warning, error)
 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas ${icons[type] || icons.info}"></i>
            <div class="toast-message">${message}</div>
        </div>
    `;

    const container = document.getElementById('toast-container');
    if (container) {
        container.appendChild(toast);

        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 4000);

        toast.addEventListener('click', () => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        });
    }
}

window.addEventListener('error', (e) => {
    showToast(`${typeof i18n !== 'undefined' ? i18n.t('error.unexpected') : 'Unexpected error'}: ${e.error?.message || 'Unknown error'}`, 'error');
});

window.addEventListener('unhandledrejection', (e) => {
    showToast(`${typeof i18n !== 'undefined' ? i18n.t('error.promise') : 'Promise error'}: ${e.reason?.message || 'Unknown error'}`, 'error');
});

let aiUpscaler;

/**
 * Simple Color Picker Component
 */
class ColorPicker {
    /**
     * Creates a basic color input element with hex input
     * @param {string} id - The ID for the color input
     * @param {string} defaultColor - Default color value in hex format
     * @param {string} label - Label text for the input
     * @returns {string} HTML string for the color input
     */
    static createColorInput(id, defaultColor = '#ffffff', label = 'Color') {
        return `
            <div class="color-picker-group">
                <label>${label}</label>
                <div class="color-input-container">
                    <input type="color" id="${id}" value="${defaultColor}" class="color-input">
                    <div class="color-preview" style="background-color: ${defaultColor}"></div>
                    <input type="text" id="${id}-hex" value="${defaultColor}" class="color-hex-input" placeholder="#ffffff">
                </div>
            </div>
        `;
    }

    /**
     * Creates a color input element with preset color swatches
     * @param {string} id - The ID for the color input
     * @param {string} defaultColor - Default color value in hex format
     * @param {string} label - Label text for the input
     * @returns {string} HTML string for the color input with presets
     */
    static createColorInputWithPresets(id, defaultColor = '#ffffff', label = 'Color') {
        const presets = [
            '#ffffff', '#000000', '#ff0000', '#00ff00', '#0000ff',
            '#ffff00', '#ff00ff', '#00ffff', '#ffa500', '#800080',
            '#808080', '#c0c0c0', '#800000', '#808000', '#008000',
            '#000080', '#008080', '#800080'
        ];

        return `
            <div class="color-picker-group">
                <label>${label}</label>
                <div class="color-input-container">
                    <input type="color" id="${id}" value="${defaultColor}" class="color-input">
                    <div class="color-preview" style="background-color: ${defaultColor}"></div>
                    <input type="text" id="${id}-hex" value="${defaultColor}" class="color-hex-input" placeholder="#ffffff">
                </div>
                <div class="color-presets">
                    ${presets.map(color => `
                        <div class="color-preset" style="background-color: ${color}" 
                             data-color="${color}" data-target="${id}" title="${color}"></div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    /**
     * Initializes color input synchronization and event handlers
     * @param {Element} container - The container element containing color inputs
     */
    static initializeColorInputs(container) {
        const colorInputs = container.querySelectorAll('input[type="color"]');
        colorInputs.forEach(input => {
            const hexInput = container.querySelector(`#${input.id}-hex`);
            const preview = input.parentElement.querySelector('.color-preview');
            
            input.addEventListener('input', (e) => {
                const color = e.target.value;
                if (hexInput) hexInput.value = color;
                if (preview) preview.style.backgroundColor = color;
                
                if (input.id.includes('watermark') && typeof window.updateWatermarkPreview === 'function') {
                    setTimeout(() => window.updateWatermarkPreview(), 10);
                }
            });

            input.addEventListener('change', (e) => {
                if (input.id.includes('watermark') && typeof window.updateWatermarkPreview === 'function') {
                    setTimeout(() => window.updateWatermarkPreview(), 10);
                }
            });

            if (hexInput) {
                hexInput.addEventListener('input', (e) => {
                    const color = e.target.value;
                    if (/^#[0-9A-F]{6}$/i.test(color)) {
                        input.value = color;
                        if (preview) preview.style.backgroundColor = color;
                        
                        if (input.id.includes('watermark') && typeof window.updateWatermarkPreview === 'function') {
                            setTimeout(() => window.updateWatermarkPreview(), 10);
                        }
                    }
                });

                hexInput.addEventListener('change', (e) => {
                    if (input.id.includes('watermark') && typeof window.updateWatermarkPreview === 'function') {
                        setTimeout(() => window.updateWatermarkPreview(), 10);
                    }
                });
            }
        });

        const presets = container.querySelectorAll('.color-preset');
        presets.forEach(preset => {
            preset.addEventListener('click', () => {
                const color = preset.dataset.color;
                const targetId = preset.dataset.target;
                const colorInput = container.querySelector(`#${targetId}`);
                const hexInput = container.querySelector(`#${targetId}-hex`);
                const preview = container.querySelector(`#${targetId}`).parentElement.querySelector('.color-preview');
                
                if (colorInput) colorInput.value = color;
                if (hexInput) hexInput.value = color;
                if (preview) preview.style.backgroundColor = color;
                
                if (targetId.includes('watermark') && typeof window.updateWatermarkPreview === 'function') {
                    setTimeout(() => window.updateWatermarkPreview(), 10);
                }
            });
        });
    }
}

const featureState = {
    aiUpscaling: { enabled: false, scale: 2 },
};

document.addEventListener('DOMContentLoaded', async () => {
    try {
        
        createFallbackAIUpscaler();
    } catch (error) {
    }

    setupFeatureHandlers();
    setupUserInterface();
});


/**
 * Creates fallback AI upscaling functionality
 */
function createFallbackAIUpscaler() {
    aiUpscaler = {
        showDialog: function() {
            if (featureState.aiUpscaling.enabled) {
                featureState.aiUpscaling.enabled = false;
                showToast(getToastMessage('features.ai_upscaling_disabled') || 'AI Upscaling disabled', 'info');
                this.updateButtonState();
                return;
            }
            
            this.closeOtherFeatures();
            const existingPanel = document.querySelector('.ai-upscaler-feature-panel');
            if (existingPanel) {
                existingPanel.remove();
                return;
            }
            
            const container = document.createElement('div');
            container.className = 'feature-panel ai-upscaler-feature-panel';
            container.innerHTML = `
                <div class="feature-header">
                    <h3><i class="fas fa-robot"></i> AI Image Upscaling</h3>
                    <button class="close-btn" onclick="this.parentElement.parentElement.remove()">×</button>
                </div>
                <div class="feature-content">
                    <div class="upscaler-options">
                        <label>
                            <input type="radio" name="scale" value="2" checked onchange="aiUpscaler.updateScale()"> 2x Upscaling
                        </label>
                        <label>
                            <input type="radio" name="scale" value="4" onchange="aiUpscaler.updateScale()"> 4x Upscaling
                        </label>
                    </div>
                    <p class="feature-note">
                        <i class="fas fa-info-circle"></i>
                        Select scale factor and click "Enable" to activate AI upscaling.
                    </p>
                    <div class="feature-actions">
                        <button class="btn btn-primary" onclick="aiUpscaler.enableFeature(); this.closest('.feature-panel').remove();">
                            Enable AI Upscaling
                        </button>
                    </div>
                </div>
            `;
            
            const toolsSection = document.querySelector('.modern-tools-grid').parentElement;
            toolsSection.appendChild(container);
        },
        
        closeOtherFeatures: function() {
            document.querySelectorAll('.feature-panel').forEach(panel => panel.remove());
        },
        
        enableFeature: function() {
            const scaleInputs = document.querySelectorAll('.ai-upscaler-feature-panel input[name="scale"]');
            let selectedScale = 2;
            scaleInputs.forEach(input => {
                if (input.checked) selectedScale = parseInt(input.value);
            });
            
            featureState.aiUpscaling.enabled = true;
            featureState.aiUpscaling.scale = selectedScale;
            this.updateButtonState();
            showToast(`AI ${selectedScale}x Upscaling enabled`, 'success');
        },
        
        updateScale: function() {
            if (featureState.aiUpscaling.enabled) {
                this.enableFeature();
            }
        },
        
        updateButtonState: function() {
            const btn = document.getElementById('ai-upscaler-btn');
            if (btn) {
                if (featureState.aiUpscaling.enabled) {
                    btn.classList.add('active');
                    btn.style.background = 'linear-gradient(135deg, #00c851, #00d4ff)';
                } else {
                    btn.classList.remove('active');
                    btn.style.background = '';
                }
            }
        }
    };
}



function setupFeatureHandlers() {
    const aiBtn = document.getElementById('ai-upscaler-btn');
    if (aiBtn && aiUpscaler) {
        aiBtn.addEventListener('click', () => {
            if (appState.files.length === 0) {
                showToast('Please select images first', 'warning');
                return;
            }
            aiUpscaler.showDialog();
        });
    }

    document.addEventListener('contextmenu', (e) => {
        const fileItem = e.target.closest('.file-item');
        if (fileItem && exifManager) {
            e.preventDefault();
            showContextMenu(e, fileItem);
        }
    });

    document.addEventListener('click', () => {
        hideContextMenu();
    });

    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'e':
                    e.preventDefault();
                    if (exifManager && appState.files.length > 0) {
                        exifManager.showEditor(appState.files[0]);
                    }
                    break;
                case 'r':
                    e.preventDefault();
                    if (rawProcessor && appState.files.length > 0) {
                        rawProcessor.showDialog();
                    }
                    break;
            }
        }
    });
}

function showContextMenu(e, fileItem) {
    const contextMenu = document.getElementById('context-menu');
    if (!contextMenu) return;

    const fileName = fileItem.querySelector('.file-name')?.textContent || '';
    const isRawFile = /\.(cr2|cr3|nef|dng|arw|orf|rw2|raf)$/i.test(fileName);

    const rawOption = document.getElementById('context-raw-process');
    if (rawOption) {
        rawOption.style.display = isRawFile ? 'flex' : 'none';
    }

    contextMenu.style.left = e.pageX + 'px';
    contextMenu.style.top = e.pageY + 'px';
    contextMenu.style.display = 'block';

    document.getElementById('context-exif-editor')?.addEventListener('click', () => {
        if (exifManager) {
            exifManager.showEditor(fileItem.dataset.filePath);
        }
        hideContextMenu();
    });

    document.getElementById('context-ai-upscale')?.addEventListener('click', () => {
        if (aiUpscaler) {
            aiUpscaler.showDialog();
        }
        hideContextMenu();
    });

    document.getElementById('context-raw-process')?.addEventListener('click', () => {
        if (rawProcessor) {
            rawProcessor.showDialog();
        }
        hideContextMenu();
    });
}

function hideContextMenu() {
    const contextMenu = document.getElementById('context-menu');
    if (contextMenu) {
        contextMenu.style.display = 'none';
    }
}

function setupUserInterface() {
    setupCollapsibleSections();
}

function setupCollapsibleSections() {
    const modernToolsBtn = document.getElementById('collapse-modern-tools');
    if (modernToolsBtn) {
        modernToolsBtn.addEventListener('click', () => {
            toggleCollapsibleSection('modern-tools', modernToolsBtn);
        });
    }

    const coreSettingsBtn = document.getElementById('collapse-core-settings');
    if (coreSettingsBtn) {
        coreSettingsBtn.addEventListener('click', () => {
            toggleCollapsibleSection('core-settings', coreSettingsBtn);
        });
    }
}

function toggleCollapsibleSection(sectionId, button) {
    const content = button.closest('.card').querySelector('.collapsible-content');
    if (!content) return;

    const isCollapsed = content.classList.contains('collapsed');

    if (isCollapsed) {
        content.classList.remove('collapsed');
        button.classList.remove('collapsed');
        button.querySelector('i').className = 'fas fa-chevron-up';
        localStorage.setItem(`section-${sectionId}-collapsed`, 'false');
    } else {
        content.classList.add('collapsed');
        button.classList.add('collapsed');
        button.querySelector('i').className = 'fas fa-chevron-down';
        localStorage.setItem(`section-${sectionId}-collapsed`, 'true');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const modernToolsCollapsed = localStorage.getItem('section-modern-tools-collapsed') === 'true';
        if (modernToolsCollapsed) {
            const btn = document.getElementById('collapse-modern-tools');
            if (btn) {
                toggleCollapsibleSection('modern-tools', btn);
            }
        }

        const coreSettingsCollapsed = localStorage.getItem('section-core-settings-collapsed') === 'true';
        if (coreSettingsCollapsed) {
            const btn = document.getElementById('collapse-core-settings');
            if (btn) {
                toggleCollapsibleSection('core-settings', btn);
            }
        }
    }, 100);
});

window.appState = appState;
window.showToast = showToast;

class ProcessingChain {
    constructor() {
        this.chain = [];
        this.stepConfigs = new Map();
        this.currentStepId = null;
        this.initializeEventListeners();
        this.initializeDragAndDrop();
    }

    initializeEventListeners() {
        const clearChainBtn = document.getElementById('clear-chain');
        if (clearChainBtn) {
            clearChainBtn.addEventListener('click', () => {
                this.clearChain();
            });
        }


        const processChainBtn = document.getElementById('process-chain');
        if (processChainBtn) {
            processChainBtn.addEventListener('click', () => {
                this.processChain();
            });
        }

        const modalClose = document.getElementById('modal-close');
        if (modalClose) {
            modalClose.addEventListener('click', () => {
                this.closeModal();
            });
        }
        
        const modalCancel = document.getElementById('modal-cancel');
        if (modalCancel) {
            modalCancel.addEventListener('click', () => {
                this.closeModal();
            });
        }

        const modalSave = document.getElementById('modal-save');
        if (modalSave) {
            modalSave.addEventListener('click', async () => {
                await this.saveStepConfig();
            });
        }

        const stepConfigModal = document.getElementById('step-config-modal');
        if (stepConfigModal) {
            stepConfigModal.addEventListener('click', (e) => {
                if (e.target === e.currentTarget) {
                    this.closeModal();
                }
            });
        }
    }

    initializeDragAndDrop() {
        const dropZone = document.getElementById('chain-drop-zone');
        const stepTemplates = document.querySelectorAll('.step-template');

        if (!dropZone || !stepTemplates.length) return;

        stepTemplates.forEach(template => {
            template.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', template.dataset.step);
                e.dataTransfer.effectAllowed = 'copy';
            });
        });

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            dropZone.classList.add('drag-over');
        });

        dropZone.addEventListener('dragleave', (e) => {
            if (!dropZone.contains(e.relatedTarget)) {
                dropZone.classList.remove('drag-over');
            }
        });

        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            
            const stepType = e.dataTransfer.getData('text/plain');
            if (stepType && !e.dataTransfer.files.length) {
                this.addStepToChain(stepType);
            }
        });
    }

    addStepToChain(stepType) {
        const stepId = `step-${Date.now()}`;
        const stepConfig = this.getDefaultConfig(stepType);
        
        this.chain.push({ id: stepId, type: stepType, config: stepConfig });
        this.stepConfigs.set(stepId, stepConfig);
        this.renderChain();
        this.updateChainState();
    }

    removeStepFromChain(stepId) {
        this.chain = this.chain.filter(step => step.id !== stepId);
        this.stepConfigs.delete(stepId);
        this.renderChain();
        this.updateChainState();
    }

    clearChain() {
        this.chain = [];
        this.stepConfigs.clear();
        this.renderChain();
        this.updateChainState();
        this.hideOutputSettings();
        this.hideProcessButton();
    }

    renderChain() {
        const chainFlow = document.getElementById('chain-flow');
        const dropZone = document.getElementById('chain-drop-zone');
        
        if (!chainFlow || !dropZone) return;
        
        const existingSteps = chainFlow.querySelectorAll('.chain-step, .chain-connector');
        existingSteps.forEach(step => step.remove());

        if (this.chain.length === 0) {
            dropZone.style.display = 'flex';
            return;
        }

        dropZone.style.display = 'flex';

        const chainStart = chainFlow.querySelector('.chain-start');
        const chainEnd = chainFlow.querySelector('.chain-end');
        
        this.chain.forEach((step, index) => {
            if (index > 0 || this.chain.length > 0) {
                const connector = document.createElement('div');
                connector.className = 'chain-connector';
                chainFlow.insertBefore(connector, dropZone);
            }

            const stepElement = this.createStepElement(step);
            chainFlow.insertBefore(stepElement, dropZone);
        });

        if (this.chain.length > 0) {
            const connector = document.createElement('div');
            connector.className = 'chain-connector';
            chainFlow.insertBefore(connector, dropZone);
        }

        if (this.chain.length > 0) {
            const connector = document.createElement('div');
            connector.className = 'chain-connector';
            chainFlow.insertBefore(connector, chainEnd);
        }
    }

    createStepElement(step) {
        const stepInfo = this.getStepInfo(step.type);
        const stepElement = document.createElement('div');
        stepElement.className = 'chain-step';
        stepElement.draggable = true;
        stepElement.dataset.stepId = step.id;

        stepElement.innerHTML = `
            <div class="chain-step-info">
                <div class="chain-step-icon" style="background: ${stepInfo.color}">
                    <i class="${stepInfo.icon}"></i>
                </div>
                <div class="chain-step-details">
                    <h4>${stepInfo.name}</h4>
                    <p>${this.getStepSummary(step)}</p>
                </div>
            </div>
            <div class="chain-step-controls">
                <button class="btn-config" data-step-id="${step.id}" data-action="configure">
                    <i class="fas fa-cog"></i>
                </button>
                <button class="btn-remove" data-step-id="${step.id}" data-action="remove">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        const configBtn = stepElement.querySelector('.btn-config');
        const removeBtn = stepElement.querySelector('.btn-remove');
        
        if (configBtn) {
            configBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.configureStep(step.id);
            });
        }
        
        if (removeBtn) {
            removeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.removeStepFromChain(step.id);
            });
        }

        return stepElement;
    }

    getStepInfo(stepType) {
        const stepInfoMap = {
            'resize': { name: 'Resize', icon: 'fas fa-expand-arrows-alt', color: '#667eea' },
            'quality': { name: 'Quality', icon: 'fas fa-compress', color: '#4299e1' },
            'format': { name: 'Format', icon: 'fas fa-file-export', color: '#38b2ac' },
            'filters': { name: 'Filters', icon: 'fas fa-magic', color: '#48bb78' },
            'watermark': { name: 'Watermark', icon: 'fas fa-stamp', color: '#68d391' },
            'brightness': { name: 'Brightness', icon: 'fas fa-sun', color: '#f6e05e' },
            'contrast': { name: 'Contrast', icon: 'fas fa-adjust', color: '#fbb957' },
            'saturation': { name: 'Saturation', icon: 'fas fa-palette', color: '#fc8181' },
            'ai-upscale': { name: 'AI Upscale', icon: 'fas fa-robot', color: '#f687b3' },
            'crop': { name: 'Crop', icon: 'fas fa-crop-alt', color: '#c53030' },
            'rotate': { name: 'Rotate/Flip', icon: 'fas fa-undo', color: '#805ad5' },
            'rename': { name: 'Rename', icon: 'fas fa-font', color: '#553c9a' },
            'exif': { name: 'EXIF', icon: 'fas fa-tags', color: '#4a5568' }
        };
        return stepInfoMap[stepType] || { name: stepType, icon: 'fas fa-cog', color: '#7f8c8d' };
    }

    getDefaultConfig(stepType) {
        const defaultConfigs = {
            'resize': { width: 1920, height: 1080, mode: 'fit', maintainAspect: true, backgroundColor: '#ffffff' },
            'quality': { quality: 80, format: 'auto' },
            'format': { outputFormat: 'jpg', quality: 90 },
            'filters': { type: 'none', strength: 50, tintColor: '#3498db' },
            'watermark': { type: 'text', text: 'Watermark', imagePath: '', imageData: '', position: 'bottom-right', opacity: 50, textColor: '#ffffff', outlineColor: '#000000', shadowColor: '#000000', outline: false, shadow: false, fontSize: 'medium', fontFamily: 'Arial' },
            'brightness': { value: 0 },
            'contrast': { value: 0 },
            'saturation': { value: 0 },
            'ai-upscale': { scale: 2, model: 'esrgan' },
            'crop': { 
                mode: 'preset', 
                preset: 'square', 
                width: 1920, 
                height: 1080, 
                x: 0, 
                y: 0, 
                centerCrop: true 
            },
            'rotate': { 
                rotation: 0, 
                flipHorizontal: false, 
                flipVertical: false 
            },
            'rename': { 
                pattern: '{original_name}', 
                counter: 1, 
                counterPadding: 3, 
                case: 'keep', 
                prefix: '', 
                suffix: '', 
                useDateTime: false, 
                dateTimeFormat: 'YYYY-MM-DD_HH-mm-ss',
                replaceSpaces: false,
                spaceReplacement: '_'
            },
            'exif': { 
                preserve: true, 
                removeLocation: false,
                removeCamera: false,
                removePersonal: false,
                removeSoftware: false,
                customRemove: [],
                remove: [] 
            }
        };
        
        const config = defaultConfigs[stepType];
        if (!config) {
            return {};
        }
        
        return { ...config };
    }

    getStepSummary(step) {
        if (!step.config || Object.keys(step.config).length === 0) {
            return 'Not configured';
        }
        
        const summaries = {
            'resize': `${step.config.width || 'auto'}×${step.config.height || 'auto'} (${step.config.mode || 'fit'})`,
            'quality': `Quality: ${step.config.quality || 80}%`,
            'format': `Convert to ${(step.config.outputFormat || 'jpg').toUpperCase()}`,
            'filters': `${step.config.type || 'none'} filter (${step.config.strength || 50}%)`,
            'watermark': step.config.type === 'text' 
                ? `Text: "${step.config.text || 'Watermark'}", ${step.config.position || 'bottom-right'}`
                : step.config.imagePath 
                    ? `Image: ${step.config.imagePath}, ${step.config.position || 'bottom-right'}`
                    : `No image selected, ${step.config.position || 'bottom-right'}`,
            'brightness': `Brightness: ${step.config.value > 0 ? '+' : ''}${step.config.value || 0}`,
            'contrast': `Contrast: ${step.config.value > 0 ? '+' : ''}${step.config.value || 0}`,
            'saturation': `Saturation: ${step.config.value > 0 ? '+' : ''}${step.config.value || 0}`,
            'ai-upscale': `${step.config.scale || 2}x upscale using ${step.config.model || 'esrgan'}`,
            'crop': step.config.mode === 'preset' 
                ? `Crop: ${step.config.preset} preset`
                : `Crop: ${step.config.width}×${step.config.height} at (${step.config.x},${step.config.y})`,
            'rotate': step.config.rotation !== 0 || step.config.flipHorizontal || step.config.flipVertical
                ? `Rotate: ${step.config.rotation}°${step.config.flipHorizontal ? ', flip H' : ''}${step.config.flipVertical ? ', flip V' : ''}`
                : 'No transformation',
            'rename': step.config.pattern !== '{original_name}' || step.config.prefix || step.config.suffix
                ? `Pattern: "${step.config.prefix}${step.config.pattern}${step.config.suffix}"`
                : 'Keep original name',
            'exif': step.config.preserve 
                ? `Preserve EXIF${step.config.removeLocation || step.config.removeCamera || step.config.removePersonal || step.config.removeSoftware || (step.config.customRemove && step.config.customRemove.length > 0) ? ' (with selective removal)' : ''}`
                : 'Remove all EXIF data'
        };
        return summaries[step.type] || 'Not configured';
    }

    configureStep(stepId) {
        const step = this.chain.find(s => s.id === stepId);
        if (!step) return;

        this.currentStepId = stepId;
        this.showConfigModal(step);
    }

    showConfigModal(step) {
        const modal = document.getElementById('step-config-modal');
        const title = document.getElementById('modal-title');
        const body = document.getElementById('modal-body');

        if (!modal || !title || !body) return;

        const stepInfo = this.getStepInfo(step.type);
        title.textContent = `Configure ${stepInfo.name}`;
        
        body.innerHTML = this.getConfigForm(step);
        
        if (step.type === 'watermark') {
            const watermarkImageInput = document.getElementById('config-watermark-image');
            if (watermarkImageInput) {
                watermarkImageInput.addEventListener('change', (e) => {
                    const filenameSpan = document.getElementById('watermark-filename');
                    if (e.target.files && e.target.files[0] && filenameSpan) {
                        filenameSpan.textContent = e.target.files[0].name;
                        filenameSpan.style.color = 'var(--success-color)';
                    }
                });
            }
        }
        
        if (step.type === 'rename') {
            this.initializeRenamePreview();
        }
        
        if (step.type === 'crop') {
            this.initializeCropMode();
        }
        
        if (step.type === 'watermark') {
            this.initializeWatermarkColors();
        }
        
        if (step.type === 'filters') {
            this.initializeFilterColors();
        }
        
        if (step.type === 'resize') {
            this.initializeResizeColors();
        }
        
        ColorPicker.initializeColorInputs(body);
        
        if (step.type === 'watermark') {
            setTimeout(() => {
                this.setupWatermarkColorListeners();
                if (typeof window.updateWatermarkPreview === 'function') {
                    window.updateWatermarkPreview();
                }
            }, 100);
        }
        
        modal.classList.add('active');
    }

    initializeRenamePreview() {
        window.updateRenamePreview = () => {
            const pattern = document.getElementById('config-rename-pattern')?.value || '{original_name}';
            const prefix = document.getElementById('config-rename-prefix')?.value || '';
            const suffix = document.getElementById('config-rename-suffix')?.value || '';
            const counter = parseInt(document.getElementById('config-rename-counter')?.value || '1');
            const padding = parseInt(document.getElementById('config-rename-padding')?.value || '3');
            const caseOption = document.getElementById('config-rename-case')?.value || 'keep';
            const useDateTime = document.getElementById('config-rename-datetime')?.checked || false;
            const dateTimeFormat = document.getElementById('config-rename-datetime-format')?.value || 'YYYY-MM-DD_HH-mm-ss';
            const replaceSpaces = document.getElementById('config-rename-spaces')?.checked || false;
            const spaceReplacement = document.getElementById('config-rename-space-replacement')?.value || '_';
            
            const previewContainer = document.getElementById('rename-preview-examples');
            if (!previewContainer) return;
            
            const sampleFiles = [
                { original: 'DSC_1234.jpg', ext: '.jpg' },
                { original: 'IMG 5678.png', ext: '.png' },
                { original: 'Photo 2024.webp', ext: '.webp' },
                { original: 'vacation photo.jpeg', ext: '.jpeg' }
            ];
            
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
            
            let previewHTML = '';
            
            sampleFiles.forEach((file, index) => {
                let newName = pattern;
                const originalNameWithoutExt = file.original.replace(file.ext, '');
                
                newName = newName
                    .replace(/{original_name}/g, originalNameWithoutExt)
                    .replace(/{counter}/g, String(counter + index).padStart(padding, '0'))
                    .replace(/{date}/g, formatDateTime('YYYY-MM-DD'))
                    .replace(/{time}/g, formatDateTime('HH-mm-ss'))
                    .replace(/{year}/g, now.getFullYear())
                    .replace(/{month}/g, String(now.getMonth() + 1).padStart(2, '0'))
                    .replace(/{day}/g, String(now.getDate()).padStart(2, '0'));
                
                newName = prefix + newName + suffix;
                
                switch (caseOption) {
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
                
                if (replaceSpaces) {
                    newName = newName.replace(/\s+/g, spaceReplacement);
                }
                
                newName += file.ext;
                
                previewHTML += `
                    <div class="preview-example">
                        <div class="original-name">${file.original}</div>
                        <div class="arrow">→</div>
                        <div class="new-name">${newName}</div>
                    </div>
                `;
            });
            
            previewContainer.innerHTML = previewHTML;
        };
        
        window.toggleDateTimeFormat = () => {
            const useDateTime = document.getElementById('config-rename-datetime')?.checked || false;
            const group = document.getElementById('datetime-format-group');
            if (group) {
                group.style.display = useDateTime ? 'block' : 'none';
            }
        };
        
        window.toggleSpaceReplacement = () => {
            const replaceSpaces = document.getElementById('config-rename-spaces')?.checked || false;
            const group = document.getElementById('space-replacement-group');
            if (group) {
                group.style.display = replaceSpaces ? 'block' : 'none';
            }
        };
        
        setTimeout(() => window.updateRenamePreview(), 100);
    }

    initializeCropMode() {
        window.updateCropMode = () => {
            const mode = document.getElementById('config-crop-mode')?.value || 'preset';
            const presetGroup = document.getElementById('crop-preset-group');
            const customGroup = document.getElementById('crop-custom-group');
            
            if (presetGroup && customGroup) {
                presetGroup.style.display = mode === 'preset' ? 'block' : 'none';
                customGroup.style.display = mode === 'custom' ? 'block' : 'none';
            }
        };
    }

    initializeWatermarkColors() {
        window.toggleWatermarkInputs = () => {
            const type = document.getElementById('config-watermark-type')?.value;
            const textGroup = document.getElementById('watermark-text-group');
            const textStyling = document.getElementById('watermark-text-styling');
            const imageGroup = document.getElementById('watermark-image-group');
            
            if (textGroup && textStyling && imageGroup) {
                textGroup.style.display = type === 'text' ? 'block' : 'none';
                textStyling.style.display = type === 'text' ? 'block' : 'none';
                imageGroup.style.display = type === 'image' ? 'block' : 'none';
            }
        };
        
        window.toggleWatermarkOutline = () => {
            const outline = document.getElementById('config-watermark-outline')?.checked;
            const settings = document.getElementById('watermark-outline-settings');
            if (settings) {
                settings.style.display = outline ? 'block' : 'none';
            }
        };
        
        window.toggleWatermarkShadow = () => {
            const shadow = document.getElementById('config-watermark-shadow')?.checked;
            const settings = document.getElementById('watermark-shadow-settings');
            if (settings) {
                settings.style.display = shadow ? 'block' : 'none';
            }
        };

        window.updateWatermarkPreview = () => {
            const previewElement = document.getElementById('watermark-preview-sample');
            if (!previewElement) return;

            const text = document.getElementById('config-watermark-text')?.value || 'Watermark';
            const fontFamily = document.getElementById('config-watermark-fontfamily')?.value || 'Arial';
            const fontSize = document.getElementById('config-watermark-fontsize')?.value || 'medium';
            const textColor = document.getElementById('config-watermark-text-color')?.value || '#ffffff';
            const outline = document.getElementById('config-watermark-outline')?.checked || false;
            const outlineColor = document.getElementById('config-watermark-outline-color')?.value || '#000000';
            const shadow = document.getElementById('config-watermark-shadow')?.checked || false;
            const shadowColor = document.getElementById('config-watermark-shadow-color')?.value || '#000000';

            previewElement.textContent = text;

            const fontSizes = {
                'small': '16px',
                'medium': '24px',
                'large': '32px',
                'extra-large': '40px'
            };

            let styles = `
                font-family: "${fontFamily}", sans-serif;
                font-size: ${fontSizes[fontSize] || '24px'};
                color: ${textColor};
                font-weight: bold;
                display: inline-block;
                padding: 8px 12px;
                border-radius: 4px;
            `;

            if (outline) {
                styles += `text-shadow: 
                    -1px -1px 0 ${outlineColor},
                    1px -1px 0 ${outlineColor},
                    -1px 1px 0 ${outlineColor},
                    1px 1px 0 ${outlineColor}`;
                
                if (shadow) {
                    styles += `, 2px 2px 4px ${shadowColor}`;
                }
            } else if (shadow) {
                styles += `text-shadow: 2px 2px 4px ${shadowColor};`;
            }

            previewElement.style.cssText = styles;
        };

        setTimeout(() => window.updateWatermarkPreview(), 100);
    }

    setupWatermarkColorListeners() {
        const colorInputSelectors = [
            '#config-watermark-text-color',
            '#config-watermark-text-color-hex',
            '#config-watermark-outline-color', 
            '#config-watermark-outline-color-hex',
            '#config-watermark-shadow-color',
            '#config-watermark-shadow-color-hex'
        ];

        colorInputSelectors.forEach(selector => {
            const input = document.querySelector(selector);
            if (input) {
                input.removeEventListener('input', window.updateWatermarkPreview);
                input.removeEventListener('change', window.updateWatermarkPreview);
                
                input.addEventListener('input', window.updateWatermarkPreview);
                input.addEventListener('change', window.updateWatermarkPreview);
            }
        });

        const presets = document.querySelectorAll('.color-preset[data-target^="config-watermark"]');
        presets.forEach(preset => {
            const existingHandler = preset._watermarkPreviewHandler;
            if (existingHandler) {
                preset.removeEventListener('click', existingHandler);
            }
            
            const newHandler = () => {
                setTimeout(() => window.updateWatermarkPreview(), 50);
            };
            preset._watermarkPreviewHandler = newHandler;
            preset.addEventListener('click', newHandler);
        });

        const checkboxes = ['#config-watermark-outline', '#config-watermark-shadow'];
        checkboxes.forEach(selector => {
            const checkbox = document.querySelector(selector);
            if (checkbox) {
                checkbox.removeEventListener('change', window.updateWatermarkPreview);
                checkbox.addEventListener('change', window.updateWatermarkPreview);
            }
        });
    }

    initializeFilterColors() {
        window.toggleFilterOptions = () => {
            const type = document.getElementById('config-filter-type')?.value;
            const tintGroup = document.getElementById('tint-color-group');
            
            if (tintGroup) {
                tintGroup.style.display = type === 'tint' ? 'block' : 'none';
            }
        };
    }

    initializeResizeColors() {
        window.toggleResizeBackground = () => {
            const mode = document.getElementById('config-mode')?.value;
            const backgroundGroup = document.getElementById('resize-background-group');
            
            if (backgroundGroup) {
                backgroundGroup.style.display = mode === 'contain' ? 'block' : 'none';
            }
        };
    }

    getConfigForm(step) {
        const forms = {
            'resize': `
                <div class="form-row">
                    <div class="form-group">
                        <label>Width (px)</label>
                        <input type="number" id="config-width" value="${step.config.width}" min="1">
                    </div>
                    <div class="form-group">
                        <label>Height (px)</label>
                        <input type="number" id="config-height" value="${step.config.height}" min="1">
                    </div>
                </div>
                <div class="form-group">
                    <label>Resize Mode</label>
                    <select id="config-mode" onchange="toggleResizeBackground()">
                        <option value="fit" ${step.config.mode === 'fit' ? 'selected' : ''}>Fit (maintain aspect ratio)</option>
                        <option value="fill" ${step.config.mode === 'fill' ? 'selected' : ''}>Fill (may crop)</option>
                        <option value="stretch" ${step.config.mode === 'stretch' ? 'selected' : ''}>Stretch (ignore aspect ratio)</option>
                        <option value="contain" ${step.config.mode === 'contain' ? 'selected' : ''}>Contain (with background)</option>
                    </select>
                </div>
                
                <div id="resize-background-group" style="display: ${step.config.mode === 'contain' ? 'block' : 'none'}">
                    ${ColorPicker.createColorInputWithPresets('config-resize-background', step.config.backgroundColor || '#ffffff', 'Background Color')}
                    <p class="form-help"><i class="fas fa-info-circle"></i> Background color used when image doesn't fill the target dimensions</p>
                </div>
            `,
            'quality': `
                <div class="form-group">
                    <label>Quality (%)</label>
                    <input type="range" id="config-quality" min="1" max="100" value="${step.config.quality}" 
                           oninput="document.getElementById('quality-value').textContent = this.value">
                    <span id="quality-value">${step.config.quality}</span>%
                </div>
            `,
            'format': `
                <div class="form-group">
                    <label>Output Format</label>
                    <select id="config-format">
                        <option value="jpg" ${step.config.outputFormat === 'jpg' ? 'selected' : ''}>JPEG</option>
                        <option value="png" ${step.config.outputFormat === 'png' ? 'selected' : ''}>PNG</option>
                        <option value="webp" ${step.config.outputFormat === 'webp' ? 'selected' : ''}>WebP</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Quality (%)</label>
                    <input type="range" id="config-quality" min="1" max="100" value="${step.config.quality}"
                           oninput="document.getElementById('format-quality-value').textContent = this.value">
                    <span id="format-quality-value">${step.config.quality}</span>%
                </div>
            `,
            'filters': `
                <div class="form-group">
                    <label>Filter Type</label>
                    <select id="config-filter-type" onchange="toggleFilterOptions()">
                        <option value="none" ${step.config.type === 'none' ? 'selected' : ''}>None</option>
                        <option value="blur" ${step.config.type === 'blur' ? 'selected' : ''}>Blur</option>
                        <option value="sharpen" ${step.config.type === 'sharpen' ? 'selected' : ''}>Sharpen</option>
                        <option value="grayscale" ${step.config.type === 'grayscale' ? 'selected' : ''}>Grayscale</option>
                        <option value="sepia" ${step.config.type === 'sepia' ? 'selected' : ''}>Sepia</option>
                        <option value="vintage" ${step.config.type === 'vintage' ? 'selected' : ''}>Vintage</option>
                        <option value="noir" ${step.config.type === 'noir' ? 'selected' : ''}>Black & White</option>
                        <option value="warm" ${step.config.type === 'warm' ? 'selected' : ''}>Warm</option>
                        <option value="cool" ${step.config.type === 'cool' ? 'selected' : ''}>Cool</option>
                        <option value="tint" ${step.config.type === 'tint' ? 'selected' : ''}>Custom Tint</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Strength (%)</label>
                    <input type="range" id="config-filter-strength" min="1" max="100" value="${step.config.strength}"
                           oninput="document.getElementById('filter-strength-value').textContent = this.value">
                    <span id="filter-strength-value">${step.config.strength}</span>%
                </div>
                
                <div id="tint-color-group" style="display: ${step.config.type === 'tint' ? 'block' : 'none'}">
                    ${ColorPicker.createColorInputWithPresets('config-filter-tint-color', step.config.tintColor || '#3498db', 'Tint Color')}
                    <p class="form-help"><i class="fas fa-info-circle"></i> Apply a custom color tint to your image</p>
                </div>
            `,
            'brightness': `
                <div class="form-group">
                    <label>Brightness Adjustment</label>
                    <input type="range" id="config-brightness" min="-100" max="100" value="${step.config.value}"
                           oninput="document.getElementById('brightness-value').textContent = this.value">
                    <span id="brightness-value">${step.config.value}</span>
                </div>
            `,
            'contrast': `
                <div class="form-group">
                    <label>Contrast Adjustment</label>
                    <input type="range" id="config-contrast" min="-100" max="100" value="${step.config.value}"
                           oninput="document.getElementById('contrast-value').textContent = this.value">
                    <span id="contrast-value">${step.config.value}</span>
                </div>
            `,
            'saturation': `
                <div class="form-group">
                    <label>Saturation Adjustment</label>
                    <input type="range" id="config-saturation" min="-100" max="100" value="${step.config.value}"
                           oninput="document.getElementById('saturation-value').textContent = this.value">
                    <span id="saturation-value">${step.config.value}</span>
                </div>
            `,
            'watermark': `
                <div class="form-group">
                    <label>Watermark Type</label>
                    <select id="config-watermark-type" onchange="toggleWatermarkInputs()">
                        <option value="text" ${(step.config.type === 'text' || !step.config.type) ? 'selected' : ''}>Text</option>
                        <option value="image" ${step.config.type === 'image' ? 'selected' : ''}>Image</option>
                    </select>
                </div>
                <div class="form-group" id="watermark-text-group" style="display: ${(step.config.type === 'text' || !step.config.type) ? 'block' : 'none'}">
                    <label>Watermark Text</label>
                    <input type="text" id="config-watermark-text" value="${step.config.text || 'Watermark'}" placeholder="Enter watermark text" oninput="updateWatermarkPreview()">
                </div>
                
                <div id="watermark-text-styling" style="display: ${(step.config.type === 'text' || !step.config.type) ? 'block' : 'none'}">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Font Family</label>
                            <select id="config-watermark-fontfamily" onchange="updateWatermarkPreview()">
                                <option value="Arial" ${step.config.fontFamily === 'Arial' || !step.config.fontFamily ? 'selected' : ''}>Arial</option>
                                <option value="Helvetica" ${step.config.fontFamily === 'Helvetica' ? 'selected' : ''}>Helvetica</option>
                                <option value="Times New Roman" ${step.config.fontFamily === 'Times New Roman' ? 'selected' : ''}>Times New Roman</option>
                                <option value="Georgia" ${step.config.fontFamily === 'Georgia' ? 'selected' : ''}>Georgia</option>
                                <option value="Verdana" ${step.config.fontFamily === 'Verdana' ? 'selected' : ''}>Verdana</option>
                                <option value="Trebuchet MS" ${step.config.fontFamily === 'Trebuchet MS' ? 'selected' : ''}>Trebuchet MS</option>
                                <option value="Impact" ${step.config.fontFamily === 'Impact' ? 'selected' : ''}>Impact</option>
                                <option value="Courier New" ${step.config.fontFamily === 'Courier New' ? 'selected' : ''}>Courier New</option>
                                <option value="Comic Sans MS" ${step.config.fontFamily === 'Comic Sans MS' ? 'selected' : ''}>Comic Sans MS</option>
                                <option value="Brush Script MT" ${step.config.fontFamily === 'Brush Script MT' ? 'selected' : ''}>Brush Script MT</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Font Size</label>
                            <select id="config-watermark-fontsize" onchange="updateWatermarkPreview()">
                                <option value="small" ${step.config.fontSize === 'small' ? 'selected' : ''}>Small</option>
                                <option value="medium" ${step.config.fontSize === 'medium' || !step.config.fontSize ? 'selected' : ''}>Medium</option>
                                <option value="large" ${step.config.fontSize === 'large' ? 'selected' : ''}>Large</option>
                                <option value="extra-large" ${step.config.fontSize === 'extra-large' ? 'selected' : ''}>Extra Large</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="watermark-live-preview">
                        <h4><i class="fas fa-eye"></i> Live Preview</h4>
                        <div class="watermark-preview-container">
                            <div class="watermark-preview-sample" id="watermark-preview-sample">
                                ${step.config.text || 'Watermark'}
                            </div>
                        </div>
                        <small class="form-help">Preview shows how your watermark will appear on images</small>
                    </div>
                    
                    ${ColorPicker.createColorInputWithPresets('config-watermark-text-color', step.config.textColor || '#ffffff', 'Text Color')}
                    
                    <div class="form-group">
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-watermark-outline" ${step.config.outline ? 'checked' : ''} onchange="toggleWatermarkOutline(); updateWatermarkPreview();">
                            <span class="checkbox-custom"></span>
                            <span>Add Text Outline</span>
                        </label>
                    </div>
                    
                    <div id="watermark-outline-settings" style="display: ${step.config.outline ? 'block' : 'none'}">
                        ${ColorPicker.createColorInput('config-watermark-outline-color', step.config.outlineColor || '#000000', 'Outline Color')}
                    </div>
                    
                    <div class="form-group">
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-watermark-shadow" ${step.config.shadow ? 'checked' : ''} onchange="toggleWatermarkShadow(); updateWatermarkPreview();">
                            <span class="checkbox-custom"></span>
                            <span>Add Drop Shadow</span>
                        </label>
                    </div>
                    
                    <div id="watermark-shadow-settings" style="display: ${step.config.shadow ? 'block' : 'none'}">
                        ${ColorPicker.createColorInput('config-watermark-shadow-color', step.config.shadowColor || '#000000', 'Shadow Color')}
                    </div>
                </div>
                
                <div class="form-group" id="watermark-image-group" style="display: ${step.config.type === 'image' ? 'block' : 'none'}">
                    <label>Watermark Image</label>
                    <div class="file-input-container">
                        <input type="file" id="config-watermark-image" accept="image/*" style="display: none;">
                        <button type="button" class="btn btn-outline" onclick="document.getElementById('config-watermark-image').click()">
                            <i class="fas fa-image"></i> Choose Image File
                        </button>
                        <span id="watermark-filename" class="file-name">
                            ${step.config.imagePath || 'No file selected'}
                        </span>
                    </div>
                    ${step.config.imageData ? '<p class="form-help" style="color: var(--success-color);"><i class="fas fa-check-circle"></i> Image ready for watermarking</p>' : '<p class="form-help">Select an image file to use as watermark</p>'}
                </div>
                <div class="form-group">
                    <label>Position</label>
                    <select id="config-watermark-position">
                        <option value="top-left" ${step.config.position === 'top-left' ? 'selected' : ''}>Top Left</option>
                        <option value="top-right" ${step.config.position === 'top-right' ? 'selected' : ''}>Top Right</option>
                        <option value="bottom-left" ${step.config.position === 'bottom-left' ? 'selected' : ''}>Bottom Left</option>
                        <option value="bottom-right" ${step.config.position === 'bottom-right' ? 'selected' : ''}>Bottom Right</option>
                        <option value="center" ${step.config.position === 'center' ? 'selected' : ''}>Center</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Opacity (%)</label>
                    <input type="range" id="config-watermark-opacity" min="1" max="100" value="${step.config.opacity}"
                           oninput="document.getElementById('watermark-opacity-value').textContent = this.value">
                    <span id="watermark-opacity-value">${step.config.opacity}</span>%
                </div>
            `,
            'ai-upscale': `
                <div class="form-group">
                    <label>Upscale Factor</label>
                    <select id="config-ai-scale">
                        <option value="2" ${step.config.scale === 2 ? 'selected' : ''}>2x Upscale</option>
                        <option value="4" ${step.config.scale === 4 ? 'selected' : ''}>4x Upscale</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>AI Model</label>
                    <select id="config-ai-model">
                        <option value="esrgan" ${step.config.model === 'esrgan' ? 'selected' : ''}>ESRGAN</option>
                        <option value="real-esrgan" ${step.config.model === 'real-esrgan' ? 'selected' : ''}>Real-ESRGAN</option>
                    </select>
                </div>
            `,
            'crop': `
                <div class="form-group">
                    <label>Crop Mode</label>
                    <select id="config-crop-mode" onchange="updateCropMode()">
                        <option value="preset" ${step.config.mode === 'preset' ? 'selected' : ''}>Use Preset</option>
                        <option value="custom" ${step.config.mode === 'custom' ? 'selected' : ''}>Custom Dimensions</option>
                    </select>
                </div>
                <div class="form-group" id="crop-preset-group" style="display: ${step.config.mode === 'preset' ? 'block' : 'none'}">
                    <label>Crop Preset</label>
                    <select id="config-crop-preset">
                        <option value="square" ${step.config.preset === 'square' ? 'selected' : ''}>Square (1:1)</option>
                        <option value="landscape" ${step.config.preset === 'landscape' ? 'selected' : ''}>Landscape (16:9)</option>
                        <option value="portrait" ${step.config.preset === 'portrait' ? 'selected' : ''}>Portrait (9:16)</option>
                        <option value="social" ${step.config.preset === 'social' ? 'selected' : ''}>Social Media (4:5)</option>
                        <option value="classic" ${step.config.preset === 'classic' ? 'selected' : ''}>Classic Photo (4:3)</option>
                    </select>
                </div>
                <div class="form-group" id="crop-custom-group" style="display: ${step.config.mode === 'custom' ? 'block' : 'none'}">
                    <div class="form-row">
                        <div class="form-group">
                            <label>Width (px)</label>
                            <input type="number" id="config-crop-width" value="${step.config.width}" min="1">
                        </div>
                        <div class="form-group">
                            <label>Height (px)</label>
                            <input type="number" id="config-crop-height" value="${step.config.height}" min="1">
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label>X Position (px)</label>
                            <input type="number" id="config-crop-x" value="${step.config.x}" min="0">
                        </div>
                        <div class="form-group">
                            <label>Y Position (px)</label>
                            <input type="number" id="config-crop-y" value="${step.config.y}" min="0">
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label class="checkbox-label">
                        <input type="checkbox" id="config-crop-center" ${step.config.centerCrop ? 'checked' : ''}>
                        <span class="checkbox-custom"></span>
                        <span>Center crop automatically</span>
                    </label>
                </div>
                <p class="form-help"><i class="fas fa-info-circle"></i> Crop removes portions of the image to achieve desired dimensions.</p>
            `,
            'rotate': `
                <div class="form-group">
                    <label>Rotation Angle</label>
                    <select id="config-rotation">
                        <option value="0" ${step.config.rotation === 0 ? 'selected' : ''}>0° (No rotation)</option>
                        <option value="90" ${step.config.rotation === 90 ? 'selected' : ''}>90° (Clockwise)</option>
                        <option value="180" ${step.config.rotation === 180 ? 'selected' : ''}>180° (Upside down)</option>
                        <option value="270" ${step.config.rotation === 270 ? 'selected' : ''}>270° (Counter-clockwise)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Flip Options</label>
                    <div class="flip-options">
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-flip-horizontal" ${step.config.flipHorizontal ? 'checked' : ''}>
                            <span class="checkbox-custom"></span>
                            <span>Flip Horizontally</span>
                        </label>
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-flip-vertical" ${step.config.flipVertical ? 'checked' : ''}>
                            <span class="checkbox-custom"></span>
                            <span>Flip Vertically</span>
                        </label>
                    </div>
                </div>
                <p class="form-help"><i class="fas fa-info-circle"></i> Apply rotation and flipping transformations to your images.</p>
            `,
            'rename': `
                <div class="rename-config">
                    <div class="form-group">
                        <label>Naming Pattern</label>
                        <input type="text" id="config-rename-pattern" value="${step.config.pattern}" placeholder="e.g., {original_name}, Photo_{counter}, {date}_{original_name}"
                               oninput="updateRenamePreview()" style="font-family: 'Courier New', monospace;">
                        <small class="form-help">Available placeholders: {original_name}, {counter}, {date}, {time}, {year}, {month}, {day}</small>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Prefix</label>
                            <input type="text" id="config-rename-prefix" value="${step.config.prefix}" placeholder="e.g., IMG_" oninput="updateRenamePreview()">
                        </div>
                        <div class="form-group">
                            <label>Suffix</label>
                            <input type="text" id="config-rename-suffix" value="${step.config.suffix}" placeholder="e.g., _edited" oninput="updateRenamePreview()">
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label>Counter Start</label>
                            <input type="number" id="config-rename-counter" value="${step.config.counter}" min="0" oninput="updateRenamePreview()">
                        </div>
                        <div class="form-group">
                            <label>Counter Padding</label>
                            <input type="number" id="config-rename-padding" value="${step.config.counterPadding}" min="1" max="10" oninput="updateRenamePreview()">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Case Conversion</label>
                        <select id="config-rename-case" onchange="updateRenamePreview()">
                            <option value="keep" ${step.config.case === 'keep' ? 'selected' : ''}>Keep Original</option>
                            <option value="lowercase" ${step.config.case === 'lowercase' ? 'selected' : ''}>lowercase</option>
                            <option value="uppercase" ${step.config.case === 'uppercase' ? 'selected' : ''}>UPPERCASE</option>
                            <option value="titlecase" ${step.config.case === 'titlecase' ? 'selected' : ''}>Title Case</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-rename-datetime" ${step.config.useDateTime ? 'checked' : ''} onchange="updateRenamePreview(); toggleDateTimeFormat();">
                            <span class="checkbox-custom"></span>
                            <span>Include Date/Time</span>
                        </label>
                    </div>
                    
                    <div class="form-group" id="datetime-format-group" style="display: ${step.config.useDateTime ? 'block' : 'none'}">
                        <label>Date/Time Format</label>
                        <select id="config-rename-datetime-format" onchange="updateRenamePreview()">
                            <option value="YYYY-MM-DD_HH-mm-ss" ${step.config.dateTimeFormat === 'YYYY-MM-DD_HH-mm-ss' ? 'selected' : ''}>2024-01-15_14-30-45</option>
                            <option value="YYYY-MM-DD" ${step.config.dateTimeFormat === 'YYYY-MM-DD' ? 'selected' : ''}>2024-01-15</option>
                            <option value="YYYYMMDD_HHMMSS" ${step.config.dateTimeFormat === 'YYYYMMDD_HHMMSS' ? 'selected' : ''}>20240115_143045</option>
                            <option value="YYYYMMDD" ${step.config.dateTimeFormat === 'YYYYMMDD' ? 'selected' : ''}>20240115</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-rename-spaces" ${step.config.replaceSpaces ? 'checked' : ''} onchange="updateRenamePreview(); toggleSpaceReplacement();">
                            <span class="checkbox-custom"></span>
                            <span>Replace Spaces</span>
                        </label>
                    </div>
                    
                    <div class="form-group" id="space-replacement-group" style="display: ${step.config.replaceSpaces ? 'block' : 'none'}">
                        <label>Replace Spaces With</label>
                        <select id="config-rename-space-replacement" onchange="updateRenamePreview()">
                            <option value="_" ${step.config.spaceReplacement === '_' ? 'selected' : ''}>Underscore (_)</option>
                            <option value="-" ${step.config.spaceReplacement === '-' ? 'selected' : ''}>Dash (-)</option>
                            <option value="." ${step.config.spaceReplacement === '.' ? 'selected' : ''}>Dot (.)</option>
                            <option value="" ${step.config.spaceReplacement === '' ? 'selected' : ''}>Remove Spaces</option>
                        </select>
                    </div>
                    
                    <div class="live-preview-section">
                        <h4><i class="fas fa-eye"></i> Live Preview</h4>
                        <div class="preview-container">
                            <div class="preview-examples" id="rename-preview-examples">
                                <!-- Preview examples will be generated here -->
                            </div>
                        </div>
                        <small class="form-help">Preview shows how your files will be renamed based on the current settings.</small>
                    </div>
                </div>
            `,
            'exif': `
                <div class="form-group">
                    <label class="checkbox-label">
                        <input type="checkbox" id="config-exif-preserve" ${step.config.preserve ? 'checked' : ''}>
                        <span class="checkbox-custom"></span>
                        <span>Preserve EXIF data</span>
                    </label>
                </div>
                <div class="form-group">
                    <label>EXIF Processing Options</label>
                    <div class="exif-options">
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-exif-remove-location" ${step.config.removeLocation ? 'checked' : ''}>
                            <span class="checkbox-custom"></span>
                            <span>Remove GPS/location data</span>
                        </label>
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-exif-remove-camera" ${step.config.removeCamera ? 'checked' : ''}>
                            <span class="checkbox-custom"></span>
                            <span>Remove camera information</span>
                        </label>
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-exif-remove-personal" ${step.config.removePersonal ? 'checked' : ''}>
                            <span class="checkbox-custom"></span>
                            <span>Remove personal data (artist, copyright, comments)</span>
                        </label>
                        <label class="checkbox-label">
                            <input type="checkbox" id="config-exif-remove-software" ${step.config.removeSoftware ? 'checked' : ''}>
                            <span class="checkbox-custom"></span>
                            <span>Remove software information</span>
                        </label>
                    </div>
                </div>
                <div class="form-group">
                    <label>Custom EXIF Tags to Remove</label>
                    <textarea id="config-exif-custom-remove" placeholder="Enter EXIF tag names to remove, one per line (e.g., Make, Model, DateTime)">${(step.config.customRemove || []).join('\\n')}</textarea>
                    <small class="form-help">Specify individual EXIF tag names to remove from images</small>
                </div>
                <p><i class="fas fa-info-circle"></i> For advanced EXIF editing, use the EXIF Editor tool.</p>
            `
        };
        
        return forms[step.type] || '<p>No configuration available for this step.</p>';
    }

    async saveStepConfig() {
        if (!this.currentStepId) return;

        const step = this.chain.find(s => s.id === this.currentStepId);
        if (!step) return;

        switch (step.type) {
            case 'resize':
                step.config.width = parseInt(document.getElementById('config-width')?.value || '1920');
                step.config.height = parseInt(document.getElementById('config-height')?.value || '1080');
                step.config.mode = document.getElementById('config-mode')?.value || 'fit';
                step.config.backgroundColor = document.getElementById('config-resize-background')?.value || '#ffffff';
                break;
            case 'quality':
                step.config.quality = parseInt(document.getElementById('config-quality')?.value || '80');
                break;
            case 'format':
                step.config.outputFormat = document.getElementById('config-format')?.value || 'jpg';
                step.config.quality = parseInt(document.getElementById('config-quality')?.value || '90');
                break;
            case 'filters':
                step.config.type = document.getElementById('config-filter-type')?.value || 'none';
                step.config.strength = parseInt(document.getElementById('config-filter-strength')?.value || '50');
                step.config.tintColor = document.getElementById('config-filter-tint-color')?.value || '#3498db';
                break;
            case 'brightness':
                step.config.value = parseInt(document.getElementById('config-brightness')?.value || '0');
                break;
            case 'contrast':
                step.config.value = parseInt(document.getElementById('config-contrast')?.value || '0');
                break;
            case 'saturation':
                step.config.value = parseInt(document.getElementById('config-saturation')?.value || '0');
                break;
            case 'watermark':
                step.config.type = document.getElementById('config-watermark-type')?.value || 'text';
                step.config.text = document.getElementById('config-watermark-text')?.value || '';
                step.config.position = document.getElementById('config-watermark-position')?.value || 'bottom-right';
                step.config.opacity = parseInt(document.getElementById('config-watermark-opacity')?.value || '50');
                step.config.fontSize = document.getElementById('config-watermark-fontsize')?.value || 'medium';
                step.config.fontFamily = document.getElementById('config-watermark-fontfamily')?.value || 'Arial';
                step.config.textColor = document.getElementById('config-watermark-text-color')?.value || '#ffffff';
                step.config.outline = document.getElementById('config-watermark-outline')?.checked || false;
                step.config.outlineColor = document.getElementById('config-watermark-outline-color')?.value || '#000000';
                step.config.shadow = document.getElementById('config-watermark-shadow')?.checked || false;
                step.config.shadowColor = document.getElementById('config-watermark-shadow-color')?.value || '#000000';
                
                const imageInput = document.getElementById('config-watermark-image');
                if (imageInput && imageInput.files && imageInput.files[0]) {
                    const file = imageInput.files[0];
                    step.config.imagePath = file.name;
                    
                    try {
                        const imageData = await new Promise((resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = (e) => resolve(e.target.result);
                            reader.onerror = reject;
                            reader.readAsDataURL(file);
                        });
                        step.config.imageData = imageData;
                    } catch (error) {
                        step.config.imageData = '';
                    }
                }
                break;
            case 'ai-upscale':
                step.config.scale = parseInt(document.getElementById('config-ai-scale')?.value || '2');
                step.config.model = document.getElementById('config-ai-model')?.value || 'esrgan';
                break;
            case 'crop':
                step.config.mode = document.getElementById('config-crop-mode')?.value || 'preset';
                step.config.preset = document.getElementById('config-crop-preset')?.value || 'square';
                step.config.width = parseInt(document.getElementById('config-crop-width')?.value || '1920');
                step.config.height = parseInt(document.getElementById('config-crop-height')?.value || '1080');
                step.config.x = parseInt(document.getElementById('config-crop-x')?.value || '0');
                step.config.y = parseInt(document.getElementById('config-crop-y')?.value || '0');
                step.config.centerCrop = document.getElementById('config-crop-center')?.checked || true;
                break;
            case 'rotate':
                step.config.rotation = parseInt(document.getElementById('config-rotation')?.value || '0');
                step.config.flipHorizontal = document.getElementById('config-flip-horizontal')?.checked || false;
                step.config.flipVertical = document.getElementById('config-flip-vertical')?.checked || false;
                break;
            case 'rename':
                step.config.pattern = document.getElementById('config-rename-pattern')?.value || '{original_name}';
                step.config.prefix = document.getElementById('config-rename-prefix')?.value || '';
                step.config.suffix = document.getElementById('config-rename-suffix')?.value || '';
                step.config.counter = parseInt(document.getElementById('config-rename-counter')?.value || '1');
                step.config.counterPadding = parseInt(document.getElementById('config-rename-padding')?.value || '3');
                step.config.case = document.getElementById('config-rename-case')?.value || 'keep';
                step.config.useDateTime = document.getElementById('config-rename-datetime')?.checked || false;
                step.config.dateTimeFormat = document.getElementById('config-rename-datetime-format')?.value || 'YYYY-MM-DD_HH-mm-ss';
                step.config.replaceSpaces = document.getElementById('config-rename-spaces')?.checked || false;
                step.config.spaceReplacement = document.getElementById('config-rename-space-replacement')?.value || '_';
                break;
            case 'exif':
                step.config.preserve = document.getElementById('config-exif-preserve')?.checked || true;
                step.config.removeLocation = document.getElementById('config-exif-remove-location')?.checked || false;
                step.config.removeCamera = document.getElementById('config-exif-remove-camera')?.checked || false;
                step.config.removePersonal = document.getElementById('config-exif-remove-personal')?.checked || false;
                step.config.removeSoftware = document.getElementById('config-exif-remove-software')?.checked || false;
                
                const customRemoveText = document.getElementById('config-exif-custom-remove')?.value || '';
                step.config.customRemove = customRemoveText.split('\\n')
                    .map(tag => tag.trim())
                    .filter(tag => tag.length > 0);
                break;
        }

        this.stepConfigs.set(this.currentStepId, step.config);
        this.renderChain();
        this.closeModal();
        this.updateAppSettings();
    }

    closeModal() {
        const modal = document.getElementById('step-config-modal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.currentStepId = null;
    }

    updateChainState() {
        appState.processingChain.steps = this.chain;
        appState.processingChain.stepConfigs = this.stepConfigs;
        appState.processingChain.isEnabled = this.chain.length > 0;
        this.updateFileCountDisplay();
    }

    updateAppSettings() {
        const outputModeSource = document.getElementById('output-mode-source');
        const outputModeCustom = document.getElementById('output-mode-custom');
        const outputFolderInput = document.getElementById('output-folder-input');
        const createSubfolder = document.getElementById('create-subfolder');
        const subfolderName = document.getElementById('subfolder-name');
        
        if (outputModeSource && outputModeCustom) {
            appState.settings.outputMode = outputModeSource.checked ? 'source' : 'custom';
            appState.settings.useSourceFolder = outputModeSource.checked;
        }
        
        if (outputFolderInput) {
            appState.settings.customOutputFolder = outputFolderInput.value;
        }
        
        if (createSubfolder) {
            appState.settings.createSubfolder = createSubfolder.checked;
        }
        
        if (subfolderName) {
            appState.settings.subfolderName = subfolderName.value || 'optimized';
        }
    }

    showOutputSettings() {
        const outputSettingsCard = document.getElementById('output-settings-card');
        if (outputSettingsCard) {
            outputSettingsCard.style.display = 'block';
        }
    }

    hideOutputSettings() {
        const outputSettingsCard = document.getElementById('output-settings-card');
        if (outputSettingsCard) {
            outputSettingsCard.style.display = 'none';
        }
    }

    showProcessButton() {
        const processSection = document.getElementById('process-section');
        if (processSection) processSection.style.display = 'block';
    }

    hideProcessButton() {
        const processSection = document.getElementById('process-section');
        if (processSection) processSection.style.display = 'none';
    }

    updateFileCountDisplay() {
        const inputStats = document.getElementById('input-stats');
        const fileCountElement = document.getElementById('file-count');
        const totalSizeElement = document.getElementById('total-size');
        
        if (inputStats && fileCountElement) {
            if (appState.files.length > 0) {
                inputStats.style.display = 'flex';
                fileCountElement.textContent = appState.files.length;
                
                if (totalSizeElement) {
                    const totalSize = appState.files.reduce((sum, file) => sum + (file.size || 0), 0);
                    totalSizeElement.textContent = formatFileSize(totalSize);
                }
                
                this.showOutputSettings();
                
                if (this.chain.length > 0) {
                    this.showProcessButton();
                }
            } else {
                inputStats.style.display = 'none';
                this.hideProcessButton();
                this.hideOutputSettings();
            }
        }
    }

    processChain() {
        if (this.chain.length === 0) {
            showToast('Please add processing steps to the chain first!', 'warning');
            return;
        }

        if (appState.files.length === 0) {
            showToast('Please add images first!', 'warning');
            return;
        }

        this.updateAppSettings();
        
        appState.processingChain.isEnabled = true;
        appState.processingChain.steps = this.chain;
        appState.processingChain.stepConfigs = this.stepConfigs;
        
        startProcessing();
    }
}

let processingChain;

document.addEventListener('DOMContentLoaded', () => {
    setupChainImageDropzone();
    
    processingChain = new ProcessingChain();
    window.processingChain = processingChain;
    
    document.addEventListener('files-updated', () => {
        if (processingChain) {
            processingChain.updateFileCountDisplay();
        }
    });
});

async function processSelectedFiles(files) {
    await handleSelectedImageFiles(files);
}

async function handleDroppedFiles(files) {
    await handleSelectedImageFiles(files);
}

/**
 * Toggle visibility of watermark input fields based on selected type
 */
function toggleWatermarkInputs() {
    const typeSelect = document.getElementById('config-watermark-type');
    if (!typeSelect) return;
    
    const type = typeSelect.value;
    const textGroup = document.getElementById('watermark-text-group');
    const imageGroup = document.getElementById('watermark-image-group');
    
    if (textGroup) {
        textGroup.style.display = type === 'text' ? 'block' : 'none';
    }
    if (imageGroup) {
        imageGroup.style.display = type === 'image' ? 'block' : 'none';
    }
}

/**
 * Set up chain image dropzone for file input
 */
function setupChainImageDropzone() {
    const dropzone = document.getElementById('chain-image-dropzone');
    
    if (!dropzone) return;
    
    dropzone.addEventListener('click', (e) => {
        if (e.target === dropzone || e.target.closest('.dropzone-content')) {
            selectImagesUsingDialog();
        }
    });
    
    dropzone.addEventListener('dragover', (e) => {
        const hasFiles = e.dataTransfer.types.includes('Files');
        const hasText = e.dataTransfer.types.includes('text/plain');
        
        if (hasFiles && !hasText) {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.add('dragover');
        }
    });
    
    dropzone.addEventListener('dragleave', (e) => {
        if (!dropzone.contains(e.relatedTarget)) {
            dropzone.classList.remove('dragover');
        }
    });
    
    dropzone.addEventListener('drop', async (e) => {
        const hasFiles = e.dataTransfer.types.includes('Files');
        const hasText = e.dataTransfer.types.includes('text/plain');
        
        if (hasFiles && !hasText && e.dataTransfer.files.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            dropzone.classList.remove('dragover');
            
            showToast('Please use the file selection dialog by clicking on this area instead of drag-and-drop for now.', 'info');
            
            await selectImagesUsingDialog();
        }
    });
    
}