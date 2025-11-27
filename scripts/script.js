// File upload functionality
let selectedFiles = [];

function initializeUploadArea() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const fileList = document.getElementById('fileList');
    const submitBtn = document.getElementById('submitBtn');
    const uploadForm = document.getElementById('uploadForm');

    // Only initialize if upload area exists (admin users only)
    if (!uploadArea || !fileInput || !fileList || !submitBtn || !uploadForm) {
        return;
    }

    // Click to browse
    uploadArea.addEventListener('click', (e) => {
        // Prevent double opening if clicking directly on the input
        if (e.target === fileInput) {
            return;
        }   
        e.preventDefault();
        fileInput.click();
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    // Prevent click event from bubbling up when clicking directly on input
    fileInput.addEventListener('click', (e) => {
        e.stopPropagation();
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });

    function handleFiles(files) {
        selectedFiles = Array.from(files);
        updateFileList();
        updateSubmitButton();
    }

    function updateFileList() {
        fileList.innerHTML = '';
        selectedFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <span class="file-item-name">${file.name}</span>
                <button type="button" class="file-item-remove" onclick="removeFile(${index})">Remove</button>
            `;
            fileList.appendChild(fileItem);
        });
    }

    function updateSubmitButton() {
        submitBtn.disabled = selectedFiles.length === 0;
    }

    // Make removeFile available globally
    window.removeFile = function(index) {
        selectedFiles.splice(index, 1);
        updateFileList();
        updateSubmitButton();
        
        // Update file input
        const dt = new DataTransfer();
        selectedFiles.forEach(file => dt.items.add(file));
        fileInput.files = dt.files;
    };

    // Form submission
    uploadForm.addEventListener('submit', (e) => {
        if (selectedFiles.length === 0) {
            e.preventDefault();
            return false;
        }
        submitBtn.innerHTML = '<span>Uploading...</span>';
        submitBtn.disabled = true;
    });
}

function searchAndFilter() {
    var input = document.getElementById("myInput");
    var filter = input.value.toUpperCase();
    var listOfFiles = document.getElementById("listOfFiles");
    
    // Get all file container divs (direct children only)
    var fileContainers = Array.from(listOfFiles.children);
    
    for (var i = 0; i < fileContainers.length; i++) {
        var fileContainer = fileContainers[i];
        
        // Get all text content from the file container (including filename and buttons)
        var txtValue = fileContainer.textContent || fileContainer.innerText;
        
        // Search in the text content (case insensitive)
        if (txtValue.toUpperCase().indexOf(filter) > -1) {
            fileContainer.style.display = "";
        } else {
            fileContainer.style.display = "none";
        }
    }
}

function scrollBottom() {
    var mydiv = document.getElementById("listOfMsgs")
    mydiv.scrollTop = mydiv.scrollHeight;
}

window.onload = function () {
    // Initialize upload area
    initializeUploadArea();

    // Handle upload message
    const uploadMessage = document.getElementById('uploadMessage');
    if (uploadMessage && uploadMessage.textContent.trim() !== '') {
        // Check if it's an error message
        if (uploadMessage.textContent.includes('Error')) {
            uploadMessage.classList.add('error');
        }
        // Show message for 5 seconds then fade out
        setTimeout(() => {
            uploadMessage.style.transition = 'opacity 0.5s';
            uploadMessage.style.opacity = '0';
            setTimeout(() => {
                uploadMessage.textContent = '';
                uploadMessage.style.opacity = '1';
                uploadMessage.classList.remove('error');
            }, 500);
        }, 5000);
    }

    var dataResult = []
    var listMsgs = []

    let url = "http://" + location.hostname + ":" + location.port + "/files";
    setInterval(() => {
        fetch(url, {
            credentials: 'include'
        }).then(response => {
            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    window.location.href = '/login';
                    return null;
                }
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
            .then((result) => {
                if (!result) return; // Skip if redirected to login
                var flag = false
                for (var i = 0; i < result.length; i++) {
                    if (dataResult.length == 0 || dataResult[i] !== result[i]) {
                        flag = true;
                        break;
                    }
                }
                if (flag) {
                    dataResult = result
                    var mydiv = document.getElementById("listOfFiles");
                    mydiv.scrollTop = mydiv.scrollHeight - mydiv.clientHeight;
                    mydiv.innerHTML = ""
                    for (var i = 0; i < dataResult.length; i++) {
                        if (dataResult[i] !== undefined) {
                            var dTag = document.createElement('div');

                            var tag = document.createElement('p');
                            tag.setAttribute('id', "p" + i);
                            tag.innerHTML = dataResult[i] + "<emsp>";
                            dTag.appendChild(tag);

                            // Create button container with flexbox layout
                            var buttonContainer = document.createElement('div');
                            buttonContainer.className = 'file-buttons';

                            // Left side buttons container
                            var leftButtons = document.createElement('div');
                            leftButtons.className = 'file-buttons-left';

                            // Add all the type of files which we want to open at runtime
                            if (dataResult[i].toUpperCase().split('.').pop().indexOf("PDF") > -1
                                || dataResult[i].toUpperCase().split('.').pop().indexOf("JS") > -1) {
                                var aTagOpen = document.createElement('a');
                                aTagOpen.setAttribute('href', dataResult[i]);
                                aTagOpen.innerHTML = "Open";
                                leftButtons.appendChild(aTagOpen);
                            }

                            var aTagDown = document.createElement('a');
                            aTagDown.setAttribute('href', dataResult[i]);
                            aTagDown.setAttribute('download', '');
                            aTagDown.innerHTML = "Download";
                            leftButtons.appendChild(aTagDown);

                            // Right side button (Delete always on the right) - only for admin
                            var rightButtons = document.createElement('div');
                            rightButtons.className = 'file-buttons-right';
                            
                            // Only show delete button for admin users
                            if (window.userRole === 'admin') {
                                var aTagDel = document.createElement('a');
                                aTagDel.setAttribute('href', "delete/?_file=" + dataResult[i]);
                                aTagDel.setAttribute('onclick', "return (() => confirm(\"are you sure you want to delete " + dataResult[i] + "?\"))()");
                                aTagDel.className = 'delete-btn';
                                aTagDel.innerHTML = "Delete";
                                rightButtons.appendChild(aTagDel);
                            }

                            // Append both containers to main container
                            buttonContainer.appendChild(leftButtons);
                            buttonContainer.appendChild(rightButtons);
                            dTag.appendChild(buttonContainer);
                            mydiv.appendChild(dTag);
                        }
                    }
                }
            })
            .catch(error => {
                console.error('Error fetching files:', error);
                // If unauthorized, redirect to login
                if (error.message && error.message.includes('401')) {
                    window.location.href = '/login';
                }
            });

        let msgUrl = "http://" + location.hostname + ":" + location.port + "/getMsgs";
        fetch(msgUrl, {
            credentials: 'include'
        }).then(response => response.json())
            .then((result) => {
                var flag = false

                if (listMsgs.length == 0 || (listMsgs[listMsgs.length - 1] !== result[result.length - 1])) {
                    flag = true;
                }
                console.log(flag + "  " + listMsgs[listMsgs.length - 1] + " " + result[result.length - 1])

                if (flag) {
                    var index = 0
                    if (listMsgs.length > 0) {
                        index = result.indexOf(listMsgs[listMsgs.length - 1]) + 1
                        listMsgs = listMsgs.concat(result.slice(index))
                    } else {
                        listMsgs = result
                    }

                    console.log(listMsgs)
                    var mydiv = document.getElementById("listOfMsgs")
                    //mydiv.scrollTop = mydiv.scrollHeight;
                    for (var i = index; i < listMsgs.length; i++) {
                        if (listMsgs[i] !== undefined) {
                            var splitMsg = listMsgs[i].split(":F@!M!@S:")
                            var dTag = document.createElement('div')

                            var tag = document.createElement('p')
                            tag.setAttribute('id', "mp" + i)
                            if (splitMsg[0] == "")
                                splitMsg[0] = "any"
                            tag.innerHTML = splitMsg[0] + " : " + splitMsg[1] + "<emsp>"
                            dTag.setAttribute('class', "container")
                            dTag.appendChild(tag)

                            var stag = document.createElement('span')
                            stag.setAttribute('id', "msp" + i)
                            stag.setAttribute('class', "time-left")
                            stag.innerHTML = splitMsg[2] + "<emsp>"
                            dTag.appendChild(stag);

                            mydiv.appendChild(dTag)
                        }
                    }
                    // Leep Scroll Bar at bottom
                    scrollBottom();

                    // Keep ChatName in Local Storage
                    if (document.getElementById("chatname").value !== "") {
                        localStorage['chatname'] = document.getElementById("chatname").value
                    } else if (localStorage['chatname'] !== undefined) {
                        document.getElementById("chatname").value = localStorage['chatname']
                    }

                }
            })
            .catch(error => alert(error));
    }, 1000);
}

function openForm() {
    if (document.getElementById("chatname").value == "") {
        alert("First Enter Your name to start chat")
    } else {
        document.getElementById("myForm").style.display = "block";
        document.getElementById("lblchatname").innerText = "Hello " + document.getElementById("chatname").value
    }
}

function closeForm() {
    document.getElementById("myForm").style.display = "none";
}