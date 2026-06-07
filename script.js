   document.documentElement.style.setProperty('--theme-color', '#555555');
    document.getElementById('theme-color').addEventListener('input', (e) => {
        document.documentElement.style.setProperty('--theme-color', e.target.value);
    });

    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const darkModeText = document.getElementById('dark-mode-text');
    const darkModeIcon = document.getElementById('dark-mode-icon');
    
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        if (document.body.classList.contains('dark-mode')) {
            darkModeText.innerText = '라이트 모드';
            darkModeIcon.className = 'fa-solid fa-sun';
        } else {
            darkModeText.innerText = '다크 모드';
            darkModeIcon.className = 'fa-solid fa-moon';
        }
    });

    const titleIcon = document.getElementById('title-icon');
    const faIcons = ['fa-headphones', 'fa-music', 'fa-compact-disc', 'fa-list', 'fa-record-vinyl'];
    let iconIndex = 0;
    titleIcon.addEventListener('click', () => {
        titleIcon.classList.remove(faIcons[iconIndex]);
        iconIndex = (iconIndex + 1) % faIcons.length;
        titleIcon.classList.add(faIcons[iconIndex]);
    });

    const mainArtTarget = document.getElementById('main-art-target');
    const mainFileInput = document.getElementById('main-file-input');
    mainArtTarget.addEventListener('click', () => mainFileInput.click());
    mainFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => mainArtTarget.style.backgroundImage = `url(${event.target.result})`;
            reader.readAsDataURL(file);
        }
    });

    function triggerItemImg(element) { element.nextElementSibling.click(); }
    function loadItemImg(inputElement, event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => inputElement.previousElementSibling.style.backgroundImage = `url(${e.target.result})`;
            reader.readAsDataURL(file);
        }
    }

    const stickerInput = document.getElementById('sticker-file-input');
    const editorBody = document.getElementById('editor-body');

    stickerInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const wrapper = document.createElement('div');
                wrapper.className = 'sticker-wrapper active';
                
                const img = document.createElement('img');
                img.src = event.target.result;

                const controls = document.createElement('div');
                controls.className = 'sticker-controls';
                controls.setAttribute('data-html2canvas-ignore', 'true');

                const deleteBtn = document.createElement('div');
                deleteBtn.className = 'delete-handle';
                deleteBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
                deleteBtn.onclick = () => wrapper.remove();

                const resizeBtn = document.createElement('div');
                resizeBtn.className = 'resize-handle';
                resizeBtn.innerHTML = '<i class="fa-solid fa-expand"></i>';

                controls.appendChild(deleteBtn);
                controls.appendChild(resizeBtn);
                wrapper.appendChild(img);
                wrapper.appendChild(controls);
                editorBody.appendChild(wrapper);

                attachStickerEvents(wrapper, resizeBtn, deleteBtn);
            };
            reader.readAsDataURL(file);
        }
        e.target.value = '';
    });

    document.addEventListener('mousedown', deactivateStickers);
    document.addEventListener('touchstart', deactivateStickers, {passive: true});

    function deactivateStickers(e) {
        if (!e.target.closest('.sticker-wrapper') && !e.target.closest('.tool-btn')) {
            document.querySelectorAll('.sticker-wrapper').forEach(s => s.classList.remove('active'));
        }
    }

    function attachStickerEvents(wrapper, resizeHandle, deleteHandle) {
        let isDragging = false;
        let isResizing = false;
        let startX, startY, startLeft, startTop, startWidth;

        wrapper.addEventListener('mousedown', activate);
        wrapper.addEventListener('touchstart', activate, {passive: false});

        function activate(e) {
            document.querySelectorAll('.sticker-wrapper').forEach(s => s.classList.remove('active'));
            wrapper.classList.add('active');
        }

        wrapper.addEventListener('mousedown', dragStart);
        wrapper.addEventListener('touchstart', dragStart, {passive: false});

        function dragStart(e) {
            if (e.target === resizeHandle || e.target === deleteHandle || e.target.closest('.delete-handle')) return;
            e.preventDefault();
            isDragging = true;
            let clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
            let clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
            startX = clientX; startY = clientY;
            startLeft = wrapper.offsetLeft; startTop = wrapper.offsetTop;

            document.addEventListener('mousemove', drag);
            document.addEventListener('touchmove', drag, {passive: false});
            document.addEventListener('mouseup', dragEnd);
            document.addEventListener('touchend', dragEnd);
        }

        function drag(e) {
            if (!isDragging) return;
            e.preventDefault();
            let clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
            let clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;
            wrapper.style.left = (startLeft + (clientX - startX)) + 'px';
            wrapper.style.top = (startTop + (clientY - startY)) + 'px';
        }

        function dragEnd() {
            isDragging = false;
            document.removeEventListener('mousemove', drag);
            document.removeEventListener('touchmove', drag);
            document.removeEventListener('mouseup', dragEnd);
            document.removeEventListener('touchend', dragEnd);
        }

        resizeHandle.addEventListener('mousedown', resizeStart);
        resizeHandle.addEventListener('touchstart', resizeStart, {passive: false});

        function resizeStart(e) {
            e.preventDefault();
            e.stopPropagation();
            isResizing = true;
            let clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
            startX = clientX;
            startWidth = wrapper.offsetWidth;

            document.addEventListener('mousemove', resize);
            document.addEventListener('touchmove', resize, {passive: false});
            document.addEventListener('mouseup', resizeEnd);
            document.addEventListener('touchend', resizeEnd);
        }

        function resize(e) {
            if (!isResizing) return;
            e.preventDefault();
            let clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
            let newWidth = Math.max(50, startWidth + (clientX - startX)); 
            wrapper.style.width = newWidth + 'px';
        }

        function resizeEnd() {
            isResizing = false;
            document.removeEventListener('mousemove', resize);
            document.removeEventListener('touchmove', resize);
            document.removeEventListener('mouseup', resizeEnd);
            document.removeEventListener('touchend', resizeEnd);
        }
    }

    function switchTab(tabName) {
        document.getElementById('btn-tab-lyrics').classList.remove('active');
        document.getElementById('btn-tab-playlist').classList.remove('active');
        document.getElementById('content-lyrics').classList.remove('active');
        document.getElementById('content-playlist').classList.remove('active');
        
        document.getElementById('lyric-tools').style.display = 'none';
        document.getElementById('playlist-tools').style.display = 'none';

        if (tabName === 'lyrics') {
            document.getElementById('btn-tab-lyrics').classList.add('active');
            document.getElementById('content-lyrics').classList.add('active');
            document.getElementById('lyric-tools').style.display = 'flex';
        } else if (tabName === 'playlist') {
            document.getElementById('btn-tab-playlist').classList.add('active');
            document.getElementById('content-playlist').classList.add('active');
            document.getElementById('playlist-tools').style.display = 'flex';
        }
    }

    const MAX_LYRICS = 11;
    const lyricsBox = document.getElementById('lyrics-box');
    lyricsBox.addEventListener('click', (e) => {
        if (e.target.classList.contains('lyric-line')) {
            document.querySelectorAll('.lyric-line').forEach(line => line.classList.remove('active'));
            e.target.classList.add('active');
        }
    });
    function addLyric() {
        if (document.querySelectorAll('.lyric-line').length >= MAX_LYRICS) { alert(`가사는 최대 ${MAX_LYRICS}줄까지만 추가할 수 있습니다.`); return; }
        const newLine = document.createElement('div');
        newLine.className = 'lyric-line';
        newLine.contentEditable = 'true';
        newLine.innerText = '가사 입력';
        lyricsBox.appendChild(newLine);
        newLine.focus();
    }

    const MAX_PLAYLIST = 8;
    const playlistBox = document.getElementById('playlist-box');
    function addPlaylistItem() {
        if (document.querySelectorAll('.playlist-item').length >= MAX_PLAYLIST) { alert(`곡은 최대 ${MAX_PLAYLIST}곡까지만 추가할 수 있습니다.`); return; }
        const newItem = document.createElement('div');
        newItem.className = 'playlist-item';
        newItem.innerHTML = `
            <div class="item-img-wrapper">
                <div class="item-img" onclick="triggerItemImg(this)"></div>
                <input type="file" accept="image/*" style="display:none;" onchange="loadItemImg(this, event)">
            </div>
            <div class="item-info">
                <div class="item-title" contenteditable="true">트랙 제목</div>
                <div class="item-artist" contenteditable="true">아티스트 이름</div>
            </div>
        `;
        playlistBox.appendChild(newItem);
        newItem.querySelector('.item-title').focus();
    }

    document.getElementById('save-btn').addEventListener('click', () => {
        document.querySelectorAll('.sticker-wrapper').forEach(s => s.classList.remove('active'));

        const target = document.getElementById('editor-body'); 
        const btn = document.getElementById('save-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 저장 중...';
        
        const isDarkMode = document.body.classList.contains('dark-mode');

        html2canvas(target, {
            scale: 3,
            useCORS: true,
            backgroundColor: isDarkMode ? '#000000' : '#ffffff',
            windowWidth: 1400,
            onclone: function(clonedDoc) {
                clonedDoc.body.classList.add('force-desktop');
                
                if (isDarkMode) { clonedDoc.body.classList.add('dark-mode'); }
                
                const clonedTarget = clonedDoc.getElementById('editor-body');
                clonedTarget.style.width = '1150px'; 
                clonedTarget.style.maxWidth = '1150px';
                clonedTarget.style.padding = '50px 60px'; 
            }
        }).then(canvas => {
            btn.innerHTML = originalText;
            const link = document.createElement('a');
            link.download = 'my_music_playlist.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        }).catch(err => {
            btn.innerHTML = originalText;
            alert('이미지 저장 중 오류가 발생했습니다.');
            console.error(err);
        });
    });