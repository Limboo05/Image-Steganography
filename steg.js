let modifiedPixels = [];

        // Button event listeners
        document.getElementById('encodeBtn').addEventListener('click', function () {
            this.classList.add('active');
            document.getElementById('decodeBtn').classList.remove('active');
            document.getElementById('encodeSection').style.display = 'block';
            document.getElementById('decodeSection').style.display = 'none';
        });

        document.getElementById('decodeBtn').addEventListener('click', function () {
            this.classList.add('active');
            document.getElementById('encodeBtn').classList.remove('active');
            document.getElementById('decodeSection').style.display = 'block';
            document.getElementById('encodeSection').style.display = 'none';
        });

        // File input labels
        document.getElementById('imageInput').addEventListener('change', function(e) {
            const label = this.nextElementSibling;
            if (e.target.files.length > 0) {
                label.innerHTML = `<i class="bi bi-check-circle-fill"></i><div><strong>${e.target.files[0].name}</strong><p class="mb-0 small text-muted">File selected</p></div>`;
            }
        });

        document.getElementById('decodeImageInput').addEventListener('change', function(e) {
            const label = this.nextElementSibling;
            if (e.target.files.length > 0) {
                label.innerHTML = `<i class="bi bi-check-circle-fill"></i><div><strong>${e.target.files[0].name}</strong><p class="mb-0 small text-muted">File selected</p></div>`;
            }
        });

        // Password toggle for encode
        document.getElementById('toggleEncodePassword').addEventListener('click', function() {
            const passwordInput = document.getElementById('encodePassword');
            const icon = this.querySelector('i');
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('bi-eye-fill');
                icon.classList.add('bi-eye-slash-fill');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('bi-eye-slash-fill');
                icon.classList.add('bi-eye-fill');
            }
        });

        // Password toggle for decode
        document.getElementById('toggleDecodePassword').addEventListener('click', function() {
            const passwordInput = document.getElementById('decodePassword');
            const icon = this.querySelector('i');
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('bi-eye-fill');
                icon.classList.add('bi-eye-slash-fill');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('bi-eye-slash-fill');
                icon.classList.add('bi-eye-fill');
            }
        });

        // Copy to clipboard functionality
        document.getElementById('copyTextBtn').addEventListener('click', function() {
            const text = document.getElementById('decodedText').innerText;
            navigator.clipboard.writeText(text).then(() => {
                const originalHTML = this.innerHTML;
                this.innerHTML = '<i class="bi bi-check-lg me-1"></i>Copied!';
                setTimeout(() => {
                    this.innerHTML = originalHTML;
                }, 2000);
            });
        });

        // Encode functionality
        document.getElementById('encodeImageBtn').addEventListener('click', function () {
            const imageInput = document.getElementById('imageInput');
            const textInput = document.getElementById('textInput');
            const passwordInput = document.getElementById('encodePassword');
            const encryptionKey = passwordInput.value;

            if (imageInput.files.length === 0 || textInput.value === '' || encryptionKey === '') {
                alert('Please select an image, enter text, and provide a password.');
                return;
            }

            const file = imageInput.files[0];
            const reader = new FileReader();

            // Show progress
            document.getElementById('encodeProgress').style.display = 'block';
            document.getElementById('encodeSuccess').style.display = 'none';

            reader.onload = function (event) {
                const img = new Image();
                img.onload = function () {
                    const canvas = document.getElementById('canvas');
                    const ctx = canvas.getContext('2d');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);

                    const imageData = ctx.getImageData(0, 0, img.width, img.height);
                    const data = imageData.data;

                    const plainText = textInput.value;
                    const encryptedText = CryptoJS.AES.encrypt(plainText, encryptionKey).toString();
                    const textLength = encryptedText.length;

                    data[2] = textLength;
                    modifiedPixels = [2];

                    for (let i = 0; i < textLength; i++) {
                        data[i * 4 + 3] = encryptedText.charCodeAt(i);
                        modifiedPixels.push(i * 4 + 3);
                    }

                    ctx.putImageData(imageData, 0, 0);
                    const encodedImage = canvas.toDataURL('image/png');
                    
                    // Hide progress, show success
                    document.getElementById('encodeProgress').style.display = 'none';
                    document.getElementById('encodeSuccess').style.display = 'block';
                    
                    download(encodedImage, 'encoded_image.png');
                    document.getElementById('visualizeBtn').style.display = 'block';
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        });

        // Decode functionality
        document.getElementById('decodeImageBtn').addEventListener('click', function () {
            const decodeImageInput = document.getElementById('decodeImageInput');
            const passwordInput = document.getElementById('decodePassword');
            const decryptionKey = passwordInput.value;

            if (decodeImageInput.files.length === 0 || decryptionKey === '') {
                alert('Please select an image and provide the password.');
                return;
            }

            const file = decodeImageInput.files[0];
            const reader = new FileReader();

            // Show progress
            document.getElementById('decodeProgress').style.display = 'block';
            document.getElementById('resultContainer').style.display = 'none';

            reader.onload = function (event) {
                const img = new Image();
                img.onload = function () {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);

                    const imageData = ctx.getImageData(0, 0, img.width, img.height);
                    const data = imageData.data;
                    const textLength = data[2];
                    let encodedText = '';

                    for (let i = 0; i < textLength; i++) {
                        encodedText += String.fromCharCode(data[i * 4 + 3]);
                    }

                    try {
                        const bytes = CryptoJS.AES.decrypt(encodedText, decryptionKey);
                        const decryptedText = bytes.toString(CryptoJS.enc.Utf8);
                        if (!decryptedText) throw new Error("Decryption failed.");
                        
                        // Hide progress, show result
                        document.getElementById('decodeProgress').style.display = 'none';
                        document.getElementById('decodedText').innerText = decryptedText;
                        document.getElementById('resultContainer').style.display = 'block';
                    } catch (error) {
                        document.getElementById('decodeProgress').style.display = 'none';
                        alert("Decryption failed. Check your password.");
                    }
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        });

        // Visualize functionality
        document.getElementById('visualizeBtn').addEventListener('click', function () {
            const canvas = document.getElementById('canvas');
            const visualizationCanvas = document.getElementById('visualizationCanvas');
            const ctx = visualizationCanvas.getContext('2d');

            visualizationCanvas.width = canvas.width;
            visualizationCanvas.height = canvas.height;
            ctx.drawImage(canvas, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            modifiedPixels.forEach(index => {
                const pixelStart = Math.floor(index / 4) * 4;
                data[pixelStart] = 255;
                data[pixelStart + 1] = 0;
                data[pixelStart + 2] = 0;
                data[pixelStart + 3] = 255;
            });

            ctx.putImageData(imageData, 0, 0);
            visualizationCanvas.style.display = 'block';
            alert('Visualization Mode: Red pixels represent modified areas.');
        });

        function download(data, filename) {
            const a = document.createElement('a');
            a.href = data;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }