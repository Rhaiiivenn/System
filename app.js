
const STORAGE_KEY = 'students_basic'
const USERS_KEY = 'sims_users'
const CURRENT_USER_KEY = 'sims_current_user'
let students = []
let users = []
let editingId = null
let _msgTimer = null

const qs = id => document.getElementById(id)
const tbody = () => qs('studentsTable').querySelector('tbody')

function loadStudents(){
  try{students = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []}catch(e){students=[]}
}

function loadUsers(){
  try{users = JSON.parse(localStorage.getItem(USERS_KEY)) || []}catch(e){users=[]}
}

function saveUsers(){
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function currentUser(){
  return localStorage.getItem(CURRENT_USER_KEY)
}

function setCurrentUser(username){
  if(username) localStorage.setItem(CURRENT_USER_KEY, username)
  else localStorage.removeItem(CURRENT_USER_KEY)
}

function saveStudents(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students))
}

function renderTable(list=students){
  const body = tbody()
  body.innerHTML = ''
  if(list.length===0){
    const tr=document.createElement('tr'); tr.innerHTML='<td colspan="6" style="text-align:center;color:#666">No records found</td>'
    body.appendChild(tr); return
  }
  list.forEach(s=>{
    const tr=document.createElement('tr')
    tr.innerHTML = `
      <td>${s.id}</td>
      <td>${s.name}</td>
      <td>${s.course}</td>
      <td>${s.year}</td>
      <td>${s.age}</td>
      <td class="actions">
        <button class="action-btn edit" data-id="${s.id}">Edit</button>
        <button class="action-btn del" data-id="${s.id}">Delete</button>
      </td>`
    body.appendChild(tr)
  })
}

function showMessage(msg, timeout=2500){
  const el = qs('message')
  el.textContent = msg; el.classList.remove('hidden')
  if(_msgTimer) clearTimeout(_msgTimer)
  _msgTimer = setTimeout(()=>{
    el.classList.add('hidden'); _msgTimer = null
  }, timeout)
}

function resetForm(){
  qs('studentForm').reset(); editingId = null; qs('studentId').disabled = false
  qs('addBtn').classList.remove('hidden'); qs('updateBtn').classList.add('hidden')
}

function addStudent(obj){
  const idVal = String(obj.id).trim()
  if(students.some(s=>String(s.id).trim().toLowerCase() === idVal.toLowerCase())){
    showMessage('Student ID already exists')
    return false
  }
  obj.id = idVal
  obj.name = String(obj.name).trim()
  students.push(obj); saveStudents(); renderTable(); showMessage('Student added')
  return true
}

function updateStudent(obj){
  const idx = students.findIndex(s=>s.id===editingId)
  if(idx === -1) { showMessage('Record not found'); return }
  students[idx].course = obj.course
  students[idx].year = obj.year
  students[idx].age = obj.age
  saveStudents(); renderTable(); resetForm(); showMessage('Student updated')
}

function deleteStudent(id){
  if(!confirm('Delete student '+id+'?')) return
  students = students.filter(s=>s.id!==id); saveStudents(); renderTable(); showMessage('Student removed')
}

function editStudent(id){
  const s = students.find(x=>x.id===id); if(!s) return
  editingId = id
  qs('studentId').value = s.id; qs('studentId').disabled = true
  qs('fullName').value = s.name
  qs('course').value = s.course
  qs('yearLevel').value = s.year
  qs('age').value = s.age
  qs('addBtn').classList.add('hidden'); qs('updateBtn').classList.remove('hidden')
}

function searchStudents(q){
  if(!q){ renderTable(); return }
  q = q.trim().toLowerCase()
  const res = students.filter(s=> String(s.id).toLowerCase()===q || String(s.name).toLowerCase().includes(q) )
  renderTable(res)
}

function exitApp(){
  if(confirm('Exit program? This will clear the interface.')){
    document.body.innerHTML = '<div style="padding:40px;text-align:center;font-family:Segoe UI,Roboto">Thank you. The app is closed.</div>'
  }
}

document.addEventListener('DOMContentLoaded', ()=>{
  loadStudents(); loadUsers(); renderTable();

  const user = currentUser()
  if(user){
    qs('authContainer').classList.add('hidden')
    qs('app').classList.remove('hidden')
    qs('welcome').textContent = 'Welcome, ' + user
    qs('logoutBtn').classList.remove('hidden')
  }

  qs('studentForm').addEventListener('submit', e=>{
    e.preventDefault();
    if(!currentUser()){ showMessage('Please login to add students'); return }
    const id = qs('studentId').value.trim()
    const name = qs('fullName').value.trim()
    const course = qs('course').value.trim()
    const year = qs('yearLevel').value
    const age = qs('age').value
    if(!id||!name) { showMessage('Please fill required fields'); return }
    if(editingId){ updateStudent({course,year,age}); return }
    const ok = addStudent({id,name,course,year,age})
    if(ok) qs('studentForm').reset()
  })

  qs('resetBtn').addEventListener('click', ()=>resetForm())
  qs('exitBtn').addEventListener('click', ()=>exitApp())
  qs('searchBtn').addEventListener('click', ()=>searchStudents(qs('searchInput').value))
  qs('showAllBtn').addEventListener('click', ()=>{qs('searchInput').value=''; renderTable()})
  qs('updateBtn').addEventListener('click', ()=>{
    if(!currentUser()){ showMessage('Please login to update students'); return }
    const course = qs('course').value.trim(); const year = qs('yearLevel').value; const age = qs('age').value
    if(!editingId){ showMessage('No record selected'); return }
    updateStudent({course,year,age})
  })

  qs('showRegisterBtn').addEventListener('click', ()=>{
    qs('loginForm').classList.add('hidden'); qs('registerForm').classList.remove('hidden')
  })
  qs('showLoginBtn').addEventListener('click', ()=>{
    qs('registerForm').classList.add('hidden'); qs('loginForm').classList.remove('hidden')
  })
  qs('registerBtn').addEventListener('click', ()=>{
    const u = qs('regUser').value.trim(); const p = qs('regPass').value; const p2 = qs('regPass2').value
    if(!u||!p) { showMessage('Please fill registration fields'); return }
    if(p !== p2){ showMessage('Passwords do not match'); return }
    if(users.some(x=>x.username===u)) { showMessage('Username already taken'); return }
    users.push({username:u,password:p}); saveUsers(); showMessage('Account created. Please login'); qs('registerForm').classList.add('hidden'); qs('loginForm').classList.remove('hidden')
    qs('regUser').value=''; qs('regPass').value=''; qs('regPass2').value=''
  })

  qs('loginForm').addEventListener('submit', e=>{
    e.preventDefault();
    const u = qs('loginUser').value.trim(); const p = qs('loginPass').value
    const found = users.find(x=>x.username===u && x.password===p)
    if(!found){ showMessage('Invalid credentials'); return }
    setCurrentUser(u)
    qs('authContainer').classList.add('hidden')
    qs('app').classList.remove('hidden')
    qs('welcome').textContent = 'Welcome, ' + u
    qs('logoutBtn').classList.remove('hidden')
    showMessage('Logged in')
    qs('loginUser').value=''; qs('loginPass').value=''
  })

  qs('logoutBtn').addEventListener('click', ()=>{
    setCurrentUser(null); qs('app').classList.add('hidden'); qs('authContainer').classList.remove('hidden')
    qs('welcome').textContent = ''
    showMessage('Logged out')
  })

  const sInput = qs('searchInput')
  if(sInput){
    sInput.addEventListener('keydown', e=>{
      if(e.key === 'Enter'){
        e.preventDefault(); searchStudents(sInput.value)
      }
    })
  }

  qs('studentsTable').addEventListener('click', e=>{
    const btn = e.target.closest('button'); if(!btn) return
    const id = btn.getAttribute('data-id')
    if(btn.classList.contains('edit')) editStudent(id)
    if(btn.classList.contains('del')) deleteStudent(id)
  })
})
