// EDIT YOUR CONTENT HERE
const certs = [
  ['Database Management System', 'Database Management System', 'dbms.pdf'],
  ['Kodbud Internship', 'Kodbud', 'kodbud.pdf'],
  ['Networking Basics', 'Cisco Networking Academy', 'networking.pdf'],
];
const skills = [
  ['Programming','☕','Java','Beginner'],
  ['Frontend Development','🧱','HTML'], ['Frontend Development','🎨','CSS'], ['Frontend Development','⚡','JavaScript'],
  ['Backend Development','🐍','Python Flask'], ['Database','🗄️','MySQL']
];
const projects = [
  ['Student Task Manager','','A student task management application for managing student information and tasks.',['Python','Flask','MySQL']],
  ['CivicAI','AI-Powered Public Complaint Verification and Smart Resolution System','A public complaint management project designed to support complaint submission, verification and resolution tracking.',['Python','Flask','MySQL','HTML','CSS','JavaScript']]
];


export const sections = [
  { name:'Home', color:0xb36bff, html:`<p>Welcome to Dharani's Dream World. Cross the glowing bridges and step up to a portal to discover my work.</p>` },

  { name:'About', color:0x3ff0ff, html:`<div class="about"><div id="avatar">
  <img src="assets/dharani.jpg" alt="Dharani">
</div><div>
    <h3 class="neon">Dharani M</h3>
    <p>I am Dharani, a B.Tech Information Technology student interested in software development and web technologies. I enjoy learning programming concepts and building practical projects. I am currently developing my skills in Java, frontend development and backend technologies.</p>
    <button data-more>Explore More</button>
    <p class="more" hidden>B.Tech Information Technology<br>St. Joseph's Institute of Technology<br>Expected graduation: 2028</p></div></div>` },

  
{
  name:'Education',
  color:0xff6bd6,
  html:`
    <div class="grid wide">

      <div class="card tilt">
        <h3>🎓 Bachelor of Technology</h3>
        <h2>B.Tech Information Technology</h2>
        <p>St. Joseph's Institute of Technology</p>
        <p>Academic Period: 2024 – 2028</p>
        <span>CGPA: 7.56</span>
      </div>

      <div class="card tilt">
        <h3>🏫 Higher Secondary Education</h3>
        <h2>HSC</h2>
        <p>Bonne Nehru Higher Secondary School</p>
        <p>12th Grade: 69%</p>
      </div>

      <div class="card tilt">
        <h3>📚 Secondary Education</h3>
        <h2>SSLC</h2>
        <p>Bonne Nehru Higher Secondary School</p>
        <p>10th Grade: 70%</p>
      </div>

    </div>
  `
},


  { name:'Skills', color:0x6b8cff, html:`<div class="grid">${skills.map(([group,icon,name,level],i)=>`<div class="card tilt float" tabindex="0" style="animation-delay:-${i*.6}s"><b>${icon}</b><h3>${name}</h3><small>${group}${level?'<br>'+level:''}</small></div>`).join('')}</div>` },

  { name:'Projects', color:0x5dffb0, html:`<div class="grid wide">${projects.map(([name,full,text,tech])=>`<div class="card tilt" tabindex="0"><i class="ring"></i><h3>${name}</h3>${full?`<small>${full}</small>`:''}<p>${text}</p>${tech.map(t=>`<span>${t}</span>`).join('')}</div>`).join('')}</div>` },

  { name:'Certificates', color:0xffc857, html:`<div class="grid">${certs.map(([title,org,file])=>`<a class="card tilt cert" href="assets/certificates/${encodeURIComponent(file)}" target="_blank" rel="noopener"><h3>${title}</h3><small>${org}</small><em>VIEW CERTIFICATE</em></a>`).join('')}</div>` },

  { name:'Contact', color:0xb36bff, html:`
    <p class="neon">Let's connect.</p>
    <p><a class="btn" href="mailto:dharani120107@gmail.com">Email me</a>
    <a class="btn" href="https://www.linkedin.com/in/dharani-m-704514378" target="_blank" rel="noopener">LinkedIn</a></p>
    <p>Email: dharani120107@gmail.com</p>
    <p>Phone: 8148903083</p>
  ` }
];

