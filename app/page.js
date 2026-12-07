"use client";

import { useEffect, useMemo, useState } from "react";

const TECH = [
  ["JavaScript","F7DF1E","javascript","000"],["TypeScript","3178C6","typescript"],["React","20232A","react"],
  ["Vue.js","4FC08D","vuedotjs"],["Node.js","339933","nodedotjs"],["PHP","777BB4","php"],
  ["Laravel","FF2D20","laravel"],["CodeIgniter","EF4223","codeigniter"],["Python","3776AB","python"],
  ["MySQL","4479A1","mysql"],["PostgreSQL","4169E1","postgresql"],["Docker","2496ED","docker"],
  ["Git","F05032","git"],["Tailwind","06B6D4","tailwindcss"],["Three.js","000000","threedotjs"],["Figma","F24E1E","figma"],
];

const INITIAL = {
  name:"Votre Nom", user:"votre-pseudo", tagline:"Développeur·se Full-Stack · Passionné·e de code propre",
  loc:"Antananarivo, Madagascar",
  about:"Je conçois des applications web de bout en bout : interfaces soignées côté front, API robustes côté back.\nJ’apprends en construisant des projets concrets.",
  working:"Mon portfolio et un projet open source", learning:"Three.js, tests automatisés",
  site:"", linkedin:"", email:"",
  techs:["JavaScript","React","Node.js","PHP","MySQL","Git"],
  projs:[{n:"Mon projet phare",u:"https://github.com/votre-pseudo/projet",d:"Une courte description de ce que fait le projet."}],
  stats:true, langs:true, views:true,
};

function esc(value) {
  return String(value || "").replace(/[&<>"]/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[char]));
}

export default function Page({ authReturnTo = "/" } = {}) {
  const [state, setState] = useState(INITIAL);
  const [tab, setTab] = useState("prev");
  const [who, setWho] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [copyText, setCopyText] = useState("Copier le README");
  const [publishText, setPublishText] = useState("Publier sur mon profil");
  const [help, setHelp] = useState("Connectez-vous avec GitHub : le dépôt de profil est créé et mis à jour automatiquement. Sans connexion, vous pouvez copier le README.");

  const selectedTech = useMemo(() => TECH.filter((tech) => state.techs.includes(tech[0])), [state.techs]);

  useEffect(() => {
    const theme = document.documentElement.dataset.theme;
    if (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.dataset.theme = "dark";
    }
    (async () => {
      try {
        const meResponse = await fetch("/api/me");
        if (!meResponse.ok) return;
        const me = await meResponse.json();
        setWho(me.login);
        setLoggedIn(true);
        setState((current) => ({
          ...current,
          user: me.login,
          name: current.name === "Votre Nom" ? (me.name || me.login) : current.name,
        }));
        const profileResponse = await fetch("/api/profile");
        if (profileResponse.ok) {
          const { config } = await profileResponse.json();
          if (config) setState({ ...config, techs: config.techs || [], user: me.login });
        }
      } catch {}
    })();
  }, []);

  function update(key, value) {
    setState((current) => ({ ...current, [key]: value }));
  }

  function markdown() {
    const lines = [`<h1 align="center">Salut, moi c’est ${state.name} 👋</h1>`];
    if (state.tagline) lines.push(`<h3 align="center">${state.tagline}</h3>`);
    if (state.views) lines.push(`<p align="center"><img src="https://komarev.com/ghpvc/?username=${state.user}&label=Visites&style=flat-square" alt="Visites"/></p>`);
    lines.push("", "### 🧑‍💻 À propos", "");
    if (state.about.trim()) lines.push(state.about.trim(), "");
    if (state.loc) lines.push(`- 📍 Basé·e à **${state.loc}**`);
    if (state.working) lines.push(`- 🔭 Je travaille sur **${state.working}**`);
    if (state.learning) lines.push(`- 🌱 J’apprends **${state.learning}**`);
    if (selectedTech.length) {
      lines.push("", "### 🛠️ Stack technique", "", "<p>");
      selectedTech.forEach(([name, color, logo, logoColor]) => {
        const label = encodeURIComponent(name).replace(/-/g, "--");
        lines.push(`  <img src="https://img.shields.io/badge/${label}-${color}?style=for-the-badge&logo=${logo}&logoColor=${logoColor ? "black" : "white"}" alt="${name}"/>`);
      });
      lines.push("</p>");
    }
    const projects = state.projs.filter((project) => project.n);
    if (projects.length) {
      lines.push("", "### 🚀 Projets en vedette", "");
      projects.forEach((project) => lines.push(`- [**${project.n}**](${project.u || "#"})${project.d ? " — " + project.d : ""}`));
    }
    if (state.stats || state.langs) {
      lines.push("", "### 📊 Statistiques GitHub", "", '<p align="center">');
      if (state.stats) lines.push(`  <img height="170" src="https://github-readme-stats.vercel.app/api?username=${state.user}&show_icons=true&hide_border=true" alt="Stats"/>`);
      if (state.langs) lines.push(`  <img height="170" src="https://github-readme-stats.vercel.app/api/top-langs/?username=${state.user}&layout=compact&hide_border=true" alt="Langages"/>`);
      lines.push("</p>");
    }
    const contacts = [];
    if (state.site) contacts.push(`[🌐 Portfolio](${state.site})`);
    if (state.linkedin) contacts.push(`[💼 LinkedIn](${state.linkedin})`);
    if (state.email) contacts.push(`[✉️ ${state.email}](mailto:${state.email})`);
    if (contacts.length) lines.push("", "### 🤝 Me contacter", "", contacts.join(" · "));
    return lines.join("\n") + "\n";
  }

  const renderedMarkdown = useMemo(markdown, [state, selectedTech]);

  function previewHtml() {
    let html = `<h1>Salut, moi c’est ${esc(state.name)} 👋</h1>`;
    if (state.tagline) html += `<p class="tag">${esc(state.tagline)}</p>`;
    html += "<h3>🧑‍💻 À propos</h3>";
    if (state.about.trim()) html += `<p>${esc(state.about.trim()).replace(/\n/g, "<br>")}</p><ul>`;
    if (state.loc) html += `<li>📍 Basé·e à <b>${esc(state.loc)}</b></li>`;
    if (state.working) html += `<li>🔭 Je travaille sur <b>${esc(state.working)}</b></li>`;
    if (state.learning) html += `<li>🌱 J’apprends <b>${esc(state.learning)}</b></li>`;
    html += "</ul>";
    if (selectedTech.length) html += `<h3>🛠️ Stack technique</h3><div>${selectedTech.map((tech) => `<span class="badge" style="background:#${tech[1]};${tech[3] ? "color:#000" : ""}">${tech[0]}</span>`).join("")}</div>`;
    const projects = state.projs.filter((project) => project.n);
    if (projects.length) html += `<h3>🚀 Projets en vedette</h3>` + projects.map((project) => `<div class="pcard"><a>${esc(project.n)}</a><small>${esc(project.d)}</small></div>`).join("");
    if (state.stats || state.langs) html += `<h3>📊 Statistiques GitHub</h3><div class="center">${state.stats ? `<span class="stat">Carte de stats de ${esc(state.user)}</span>` : ""}${state.langs ? '<span class="stat">Langages les plus utilisés</span>' : ""}</div>`;
    const contacts = [state.site && "🌐 Portfolio", state.linkedin && "💼 LinkedIn", state.email && "✉️ " + esc(state.email)].filter(Boolean);
    if (contacts.length) html += `<h3>🤝 Me contacter</h3><p>${contacts.join(" · ")}</p>`;
    return html;
  }

  async function copyMarkdown() {
    try {
      await navigator.clipboard.writeText(renderedMarkdown);
      setCopyText("Copié ✓");
    } catch {
      setTab("md");
      setCopyText("Sélectionnez le Markdown");
    }
    setTimeout(() => setCopyText("Copier le README"), 1800);
  }

  async function publish() {
    setPublishText("Publication…");
    try {
      const response = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: state, markdown: renderedMarkdown }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Échec");
      setPublishText("Publié ✓");
      setHelp(`Profil mis à jour : <a href="${data.url}" target="_blank" rel="noopener">voir mon profil</a>.`);
    } catch (error) {
      setPublishText(error.message);
    }
  }

  function toggleTheme() {
    const dark = document.documentElement.dataset.theme === "dark";
    document.documentElement.dataset.theme = dark ? "light" : "dark";
  }

  function textField(key, label, placeholder) {
    return (
      <>
        <label>{label}</label>
        <input value={state[key]} placeholder={placeholder} onChange={(event) => update(key, event.target.value)} />
      </>
    );
  }

  return (
    <>
      <header>
        <div><h1>Éditeur de profil GitHub</h1><p>Créez un README de profil façon portfolio, avec aperçu en direct.</p></div>
        <div className="row">
          {who && <span className="note" style={{ margin: 0 }}>@{who}</span>}
          {!loggedIn && <a className="btn" href={`/auth/login?returnTo=${encodeURIComponent(authReturnTo)}`}>Se connecter avec GitHub</a>}
          {loggedIn && <button className="btn" onClick={publish} disabled={publishText === "Publication…"}>{publishText}</button>}
          {loggedIn && <button className="btn sec" onClick={async () => { await fetch("/auth/logout", { method:"POST" }); location.reload(); }}>Déconnexion</button>}
          <button className="btn sec" onClick={toggleTheme}>Thème</button>
        </div>
      </header>
      <div className="wrap">
        <div>
          <div className="card"><h2>Identité</h2>{textField("name","Nom affiché")}{textField("user","Pseudo GitHub")}{textField("tagline","Titre / accroche")}{textField("loc","Localisation")}</div>
          <div className="card"><h2>À propos</h2><textarea value={state.about} onChange={(event) => update("about", event.target.value)} /><label>Je travaille actuellement sur</label><input value={state.working} onChange={(event) => update("working", event.target.value)} /><label>J’apprends</label><input value={state.learning} onChange={(event) => update("learning", event.target.value)} /></div>
          <div className="card"><h2>Stack technique</h2><div className="chips">{TECH.map(([name]) => <button key={name} className={`chip ${state.techs.includes(name) ? "on" : ""}`} onClick={() => update("techs", state.techs.includes(name) ? state.techs.filter((item) => item !== name) : [...state.techs, name])}>{name}</button>)}</div></div>
          <div className="card"><h2>Projets en vedette</h2>
            {state.projs.map((project, index) => <div className="proj" key={index}><button className="x" title="Supprimer" onClick={() => update("projs", state.projs.filter((_, itemIndex) => itemIndex !== index))}>×</button><label>Nom</label><input value={project.n} onChange={(event) => update("projs", state.projs.map((item, itemIndex) => itemIndex === index ? { ...item, n:event.target.value } : item))}/><label>Lien</label><input value={project.u} onChange={(event) => update("projs", state.projs.map((item, itemIndex) => itemIndex === index ? { ...item, u:event.target.value } : item))}/><label>Description</label><input value={project.d} onChange={(event) => update("projs", state.projs.map((item, itemIndex) => itemIndex === index ? { ...item, d:event.target.value } : item))}/></div>)}
            <button className="btn sec" onClick={() => update("projs", [...state.projs, { n:"", u:"", d:"" }])}>+ Ajouter un projet</button>
          </div>
          <div className="card"><h2>Contact</h2>{textField("site","Site / portfolio","https://monsite.dev")}{textField("linkedin","LinkedIn (URL)","https://linkedin.com/in/…")}{textField("email","E-mail","moi@exemple.com")}</div>
          <div className="card"><h2>Options</h2><div className="row"><label><input type="checkbox" checked={state.stats} onChange={(event) => update("stats", event.target.checked)} /> Statistiques GitHub</label><label><input type="checkbox" checked={state.langs} onChange={(event) => update("langs", event.target.checked)} /> Langages les plus utilisés</label></div><div className="row" style={{ marginTop:6 }}><label><input type="checkbox" checked={state.views} onChange={(event) => update("views", event.target.checked)} /> Compteur de visites</label></div></div>
        </div>
        <div>
          <div className="tabs"><button className={`tab ${tab === "prev" ? "on" : ""}`} onClick={() => setTab("prev")}>Aperçu</button><button className={`tab ${tab === "md" ? "on" : ""}`} onClick={() => setTab("md")}>Markdown</button><span className="sp" /><button className="btn" onClick={copyMarkdown}>{copyText}</button></div>
          {tab === "prev" ? <div className="card preview" dangerouslySetInnerHTML={{ __html: previewHtml() }} /> : <div className="card"><pre>{renderedMarkdown}</pre></div>}
          <p className="note" dangerouslySetInnerHTML={{ __html: help }} />
        </div>
      </div>
    </>
  );
}
