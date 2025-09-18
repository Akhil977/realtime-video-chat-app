const socket = io('/');
const videoGrid = document.getElementById('video-grid');
const myPeer = new Peer(undefined, { host: '/', port: 3001 });
const myVideo = document.createElement('video');
myVideo.muted = true;

const peers = {};

// Dynamic room ID from URL
let ROOM_ID = window.location.pathname.substring(1);
if (!ROOM_ID) {
    ROOM_ID = Math.random().toString(36).substring(2, 10);
    window.location.pathname = ROOM_ID; // redirect to new room
}

document.getElementById('room-link').innerText = window.location.href;

// Get user media
navigator.mediaDevices.getUserMedia({ video: true, audio: true })
.then(stream => {
    addVideoStream(myVideo, stream);

    // Answer incoming calls
    myPeer.on('call', call => {
        call.answer(stream);
        const video = document.createElement('video');
        call.on('stream', userVideoStream => {
            addVideoStream(video, userVideoStream);
        });
    });

    // Connect to all existing users
    socket.on('all-users', users => {
        users.forEach(userId => {
            connectToNewUser(userId, stream);
        });
    });

    // Connect when a new user joins later
    socket.on('user-connected', userId => {
        connectToNewUser(userId, stream);
    });
});

// Disconnect handling
socket.on('user-disconnected', userId => {
    if (peers[userId]) peers[userId].close();
});

// Open peer connection
myPeer.on('open', id => {
    socket.emit('join-room', ROOM_ID, id);
});

// Call new users
function connectToNewUser(userId, stream) {
    const call = myPeer.call(userId, stream);
    const video = document.createElement('video');
    call.on('stream', userVideoStream => {
        addVideoStream(video, userVideoStream);
    });
    call.on('close', () => video.remove());
    peers[userId] = call;
}

// Add video stream to DOM
function addVideoStream(video, stream) {
    video.srcObject = stream;
    video.addEventListener('loadedmetadata', () => video.play());
    videoGrid.append(video);
}
