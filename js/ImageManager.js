/**
 * 画像管理クラス
 */
class ImageManager {
    constructor(calendar) {
        this.calendar = calendar;
        this.currentImages = [];
        this.currentEditImages = [];
        this.currentImageArray = [];
        this.currentImageIndex = 0;
        this.initializeElements();
    }
    
    initializeElements() {
        // メモと画像機能の要素
        this.imageInput = document.getElementById('imageInput');
        this.addImageBtn = document.getElementById('addImageBtn');
        this.imagePreview = document.getElementById('imagePreview');
        
        // 編集用の要素
        this.editImageInput = document.getElementById('editImageInput');
        this.editAddImageBtn = document.getElementById('editAddImageBtn');
        this.removeImageBtn = document.getElementById('removeImageBtn');
        this.editImagePreview = document.getElementById('editImagePreview');
        
        // 画像拡大表示モーダル要素
        this.imageModal = document.getElementById('imageModal');
        this.expandedImage = document.getElementById('expandedImage');
        this.imageClose = document.querySelector('.image-close');
        this.prevImageBtn = document.getElementById('prevImageBtn');
        this.nextImageBtn = document.getElementById('nextImageBtn');
        this.imageCounter = document.getElementById('imageCounter');
        this.imageName = document.getElementById('imageName');
    }
    
    bindEvents() {
        // メモと画像機能のイベント
        this.addImageBtn.addEventListener('click', () => this.imageInput.click());
        this.imageInput.addEventListener('change', (e) => this.handleImageSelect(e));
        
        // 編集用のイベント
        this.editAddImageBtn.addEventListener('click', () => this.editImageInput.click());
        this.editImageInput.addEventListener('change', (e) => this.handleEditImageSelect(e));
        this.removeImageBtn.addEventListener('click', () => this.removeCurrentImage());
        
        // 画像拡大表示モーダルのイベント
        this.imageClose.addEventListener('click', () => this.closeImageModal());
        this.prevImageBtn.addEventListener('click', () => this.showPreviousImage());
        this.nextImageBtn.addEventListener('click', () => this.showNextImage());
        this.imageModal.addEventListener('click', (e) => {
            if (e.target === this.imageModal) {
                this.closeImageModal();
            }
        });
        
        // キーボードナビゲーション
        document.addEventListener('keydown', (e) => {
            if (this.imageModal.classList.contains('show')) {
                if (e.key === 'Escape') {
                    this.closeImageModal();
                } else if (e.key === 'ArrowLeft') {
                    this.showPreviousImage();
                } else if (e.key === 'ArrowRight') {
                    this.showNextImage();
                }
            }
        });
    }
    
    /**
     * 画像選択処理
     */
    handleImageSelect(event) {
        const files = Array.from(event.target.files);
        
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.currentImages.push({
                        name: file.name,
                        data: e.target.result
                    });
                    this.updateImagePreview();
                };
                reader.readAsDataURL(file);
            }
        });
        
        // ファイル選択をリセット
        event.target.value = '';
    }
    
    /**
     * 画像プレビュー更新
     */
    updateImagePreview() {
        this.imagePreview.innerHTML = '';
        
        this.currentImages.forEach((image, index) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            
            const img = document.createElement('img');
            img.src = image.data;
            img.className = 'preview-image';
            img.alt = image.name;
            img.title = 'クリックで拡大表示';
            
            // 画像クリックで拡大表示
            img.addEventListener('click', () => {
                this.openImageModal(this.currentImages, index);
            });
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-preview';
            removeBtn.innerHTML = '×';
            removeBtn.onclick = (e) => {
                e.stopPropagation();
                this.currentImages.splice(index, 1);
                this.updateImagePreview();
            };
            
            previewItem.appendChild(img);
            previewItem.appendChild(removeBtn);
            this.imagePreview.appendChild(previewItem);
        });
    }
    
    /**
     * 編集用画像選択処理
     */
    handleEditImageSelect(event) {
        const files = Array.from(event.target.files);
        
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.currentEditImages.push({
                        name: file.name,
                        data: e.target.result
                    });
                    this.updateEditImagePreview();
                };
                reader.readAsDataURL(file);
            }
        });
        
        event.target.value = '';
    }
    
    /**
     * 編集用画像プレビュー更新
     */
    updateEditImagePreview() {
        this.editImagePreview.innerHTML = '';
        
        this.currentEditImages.forEach((image, index) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            
            const img = document.createElement('img');
            img.src = image.data;
            img.className = 'preview-image';
            img.alt = image.name;
            img.title = 'クリックで拡大表示';
            
            // 画像クリックで拡大表示
            img.addEventListener('click', () => {
                this.openImageModal(this.currentEditImages, index);
            });
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-preview';
            removeBtn.innerHTML = '×';
            removeBtn.onclick = (e) => {
                e.stopPropagation();
                this.currentEditImages.splice(index, 1);
                this.updateEditImagePreview();
            };
            
            previewItem.appendChild(img);
            previewItem.appendChild(removeBtn);
            this.editImagePreview.appendChild(previewItem);
        });
    }
    
    /**
     * 現在の画像をすべて削除
     */
    removeCurrentImage() {
        this.currentEditImages = [];
        this.updateEditImagePreview();
    }
    
    /**
     * 画像拡大表示モーダルを開く
     */
    openImageModal(imageArray, startIndex = 0) {
        this.currentImageArray = imageArray;
        this.currentImageIndex = startIndex;
        this.updateImageModal();
        this.imageModal.classList.add('show');
    }
    
    /**
     * 画像拡大表示モーダルを閉じる
     */
    closeImageModal() {
        this.imageModal.classList.remove('show');
        this.currentImageArray = [];
        this.currentImageIndex = 0;
    }
    
    /**
     * 画像モーダルの表示を更新
     */
    updateImageModal() {
        if (this.currentImageArray.length === 0) return;
        
        const currentImage = this.currentImageArray[this.currentImageIndex];
        this.expandedImage.src = currentImage.data;
        this.expandedImage.alt = currentImage.name;
        this.imageName.textContent = currentImage.name;
        
        // ナビゲーション更新
        this.imageCounter.textContent = `${this.currentImageIndex + 1} / ${this.currentImageArray.length}`;
        
        // ナビゲーションボタンの有効/無効状態
        this.prevImageBtn.disabled = this.currentImageIndex === 0;
        this.nextImageBtn.disabled = this.currentImageIndex === this.currentImageArray.length - 1;
        
        // ナビゲーションボタンの表示/非表示（画像が1枚の場合は非表示）
        const showNavigation = this.currentImageArray.length > 1;
        this.prevImageBtn.style.display = showNavigation ? 'block' : 'none';
        this.nextImageBtn.style.display = showNavigation ? 'block' : 'none';
        this.imageCounter.style.display = showNavigation ? 'block' : 'none';
    }
    
    /**
     * 前の画像を表示
     */
    showPreviousImage() {
        if (this.currentImageIndex > 0) {
            this.currentImageIndex--;
            this.updateImageModal();
        }
    }
    
    /**
     * 次の画像を表示
     */
    showNextImage() {
        if (this.currentImageIndex < this.currentImageArray.length - 1) {
            this.currentImageIndex++;
            this.updateImageModal();
        }
    }
    
    /**
     * 現在の画像をクリア
     */
    clearCurrentImages() {
        this.currentImages = [];
        this.updateImagePreview();
    }
    
    /**
     * 現在の画像のコピーを取得
     */
    getCurrentImages() {
        return [...this.currentImages];
    }
    
    /**
     * 編集用画像を設定
     */
    setEditImages(images) {
        this.currentEditImages = images ? [...images] : [];
        this.updateEditImagePreview();
    }
    
    /**
     * 編集用画像のコピーを取得
     */
    getCurrentEditImages() {
        return [...this.currentEditImages];
    }
}