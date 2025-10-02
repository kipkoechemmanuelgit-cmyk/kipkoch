
if(!window.firebaseConfig){ console.warn('firebaseConfig missing.'); }
const app = firebase.initializeApp(window.firebaseConfig || {});
const auth = firebase.auth();
const db = firebase.firestore();

const CLOUDINARY_CLOUD = "dhaokoikh";
const CLOUDINARY_PRESET = "unsigned_preset";

const btnSignUp = document.getElementById('btnSignUp');
const btnSignIn = document.getElementById('btnSignIn');
const btnGoogle = document.getElementById('btnGoogle');
const btnSignOut = document.getElementById('btnSignOut');
const email = document.getElementById('email');
const password = document.getElementById('password');
const displayName = document.getElementById('displayName');
const authCard = document.getElementById('authCard');
const chatCard = document.getElementById('chatCard');
const userDisplay = document.getElementById('userDisplay');
const feed = document.getElementById('feed');
const msgText = document.getElementById('msgText');
const msgImage = document.getElementById('msgImage');
const btnSend = document.getElementById('btnSend');

btnSignUp.addEventListener('click', async ()=>{
  const e = email.value.trim(), p = password.value.trim(), n = displayName.value.trim();
  if(!e||!p||!n) return alert('Enter name, email and password');
  try{ const cred = await auth.createUserWithEmailAndPassword(e,p); await cred.user.updateProfile({displayName:n}); email.value=''; password.value=''; displayName.value=''; }catch(err){ alert(err.message); }
});
btnSignIn.addEventListener('click', async ()=>{
  try{ await auth.signInWithEmailAndPassword(email.value.trim(), password.value.trim()); email.value=''; password.value=''; }catch(err){ alert(err.message); }
});
btnGoogle.addEventListener('click', async ()=>{
  const provider = new firebase.auth.GoogleAuthProvider();
  try{ await auth.signInWithPopup(provider); }catch(err){ alert(err.message); }
});
btnSignOut.addEventListener('click', ()=> auth.signOut());

btnSend.addEventListener('click', async ()=>{
  const user = auth.currentUser;
  if(!user) return alert('Please sign in');
  const text = msgText.value.trim();
  const file = msgImage.files[0];
  if(!text && !file) return alert('Add text or image');
  const message = { uid:user.uid, name:user.displayName||user.email, text:'', created: firebase.firestore.FieldValue.serverTimestamp() };
  try{
    if(file){
      const form = new FormData();
      form.append('file', file);
      form.append('upload_preset', CLOUDINARY_PRESET);
      const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/upload`;
      const res = await fetch(url, { method:'POST', body: form });
      const data = await res.json();
      if(data && data.secure_url) message.image = data.secure_url;
    }
    if(text) message.text = text;
    await db.collection('messages').add(message);
    msgText.value=''; msgImage.value='';
  }catch(err){ alert('Send failed: '+err.message); }
});

function renderMessage(doc, currentUid){
  const d = doc.data();
  const div = document.createElement('div');
  div.className = 'post' + (d.uid===currentUid? ' right' : '');
  const avatar = document.createElement('div');
  avatar.className='avatar';
  avatar.textContent = (d.name||'U').split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();
  const bubble = document.createElement('div');
  bubble.className='bubble' + (d.uid===currentUid? ' me' : '');
  let html = `<strong>${d.name||'User'}</strong><div class="meta">${d.created && d.created.toDate ? d.created.toDate().toLocaleString() : ''}</div>`;
  if(d.text) html += `<div style="margin-top:6px">${d.text}</div>`;
  if(d.image) html += `<div style="margin-top:8px"><img src="${d.image}" style="max-width:320px;border-radius:8px"></div>`;
  bubble.innerHTML = html;
  div.appendChild(avatar);
  div.appendChild(bubble);
  return div;
}

let unsubscribe = null;
auth.onAuthStateChanged(user=>{
  if(user){
    userDisplay.textContent = user.displayName || user.email;
    btnSignOut.style.display='inline-block';
    authCard.style.display='none';
    chatCard.style.display='block';
    if(unsubscribe) unsubscribe();
    unsubscribe = db.collection('messages').orderBy('created','desc').limit(200).onSnapshot(snap=>{
      feed.innerHTML='';
      snap.forEach(doc=>{
        const node = renderMessage(doc, user.uid);
        feed.appendChild(node);
      });
      feed.scrollTop = feed.scrollHeight;
    });
  } else {
    userDisplay.textContent='';
    btnSignOut.style.display='none';
    authCard.style.display='block';
    chatCard.style.display='none';
    if(unsubscribe) { unsubscribe(); unsubscribe = null; }
  }
});
