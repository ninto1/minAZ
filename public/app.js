async function api(path, opts) {
    const res = await fetch(path, Object.assign({
        headers: { 'content-type': 'application/json' }
    }, opts || {}));

    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

let selectedProject = null;

function formatSeconds(s) {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h}h ${m}m ${sec}s`;
}

async function loadProjects() {
    const projects = await api('/api/projects');
    const container = document.getElementById('projects');
    container.innerHTML = '';

    projects.forEach(p => {
        const div = document.createElement('div');
        div.className = 'project';

        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'project';
        radio.value = p.id;
        radio.onchange = () => selectedProject = p.id;

        const label = document.createElement('span');
        label.textContent = ' ' + p.name;

        div.appendChild(radio);
        div.appendChild(label);
        container.appendChild(div);
    });
}

async function getProjectName(id) {
    const projects = await api('/api/projects');
    const p = projects.find(x => x.id === id);
    return p ? p.name : id;
}

async function refresh() {
    try {
        await loadProjects();
        const { entries, active } = await api('/api/entries');

        const eDiv = document.getElementById('entries');
        eDiv.innerHTML = '';
        const table = document.createElement('table');
        const header = document.createElement('tr');
        header.innerHTML = '<th>Projekt</th><th>Start</th><th>Ende</th><th>Dauer</th>';
        table.appendChild(header);

        for (const e of entries) {
            const tr = document.createElement('tr');
            const pd = await getProjectName(e.projectId);
            const start = new Date(e.start).toLocaleString();
            const end = e.end ? new Date(e.end).toLocaleString() : '---';
            const dur = e.end ? formatSeconds(Math.round((new Date(e.end) - new Date(e.start)) / 1000)) : '---';
            tr.innerHTML = `<td>${pd}</td><td>${start}</td><td>${end}</td><td>${dur}</td>`;
            table.appendChild(tr);
        }
        eDiv.appendChild(table);

        const aDiv = document.getElementById('active');
        if (active) {
            aDiv.textContent = 'Projekt: ' + await getProjectName(active.projectId) + ' — seit ' + new Date(active.start).toLocaleString();
        } else {
            aDiv.textContent = 'Nicht aktiv';
        }

        const summary = await api('/api/summary');
        const sumDiv = document.getElementById('summary');
        sumDiv.innerHTML = `<div class="small">Gesamt: ${formatSeconds(summary.totalSeconds)}</div>`;
        summary.perProject.forEach(p => {
            const d = document.createElement('div');
            d.textContent = `${p.name}: ${formatSeconds(p.seconds)}`;
            sumDiv.appendChild(d);
        });

    } catch (e) {
        console.error(e);
        alert('Fehler: ' + e.message);
    }
}


const projectNameInput = document.getElementById('projectName');
document.getElementById('createProject').onclick = async () => {
    const name = projectNameInput.value.trim();
    if (!name) return alert('Name eingeben');

    await api('/api/projects', {
        method: 'POST',
        body: JSON.stringify({ name })
    });

    projectNameInput.value = '';
    await refresh();
};

document.getElementById('startBtn').onclick = async () => {
    if (!selectedProject) return alert('Projekt auswählen');

    try {
        await api('/api/start', {
            method: 'POST',
            body: JSON.stringify({ projectId: selectedProject })
        });
        await refresh();
    } catch (e) {
        alert('Start fehlgeschlagen: ' + e.message);
    }
};

document.getElementById('stopBtn').onclick = async () => {
    try {
        await api('/api/stop', { method: 'POST' });
        await refresh();
    } catch (e) {
        alert('Stop fehlgeschlagen: ' + e.message);
    }
};


refresh();
setInterval(refresh, 30000);
