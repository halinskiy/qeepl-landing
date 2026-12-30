(() => {
  const manual = document.querySelector(".installer .manual");
  const status = document.querySelector(".installer [role=status]");
  const notes = document.getElementById("whats-new");
  const api = "https://api.github.com/repos/halinskiy/qeepl-updates/releases/latest";
  let clicked = false;
  manual.addEventListener("click", () => {
    clicked = true;
    status.textContent = "If your download did not start, use the link below.";
  });

  // Keep-a-Changelog headings, bullets and wrapped continuation lines.
  function clean(text) {
    return text.replace(/`([^`]+)`/g, "$1").replace(/[*][*]([^*]+)[*][*]/g, "$1")
      .replace(/__([^_]+)__/g, "$1").replace(/[*]([^*]+)[*]/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s*[\u2013\u2014]\s*/g, ", ")
      .replace(/[\u00ab\u00bb]/g, '"').replace(/\s+/g, " ").trim();
  }
  function showNotes(body, tag) {
    let heading, list, last;
    for (const row of body.split("\n")) {
      const line = row.trim();
      const title = line.match(/^(#{1,6})\s+(.*)$/);
      const bullet = line.match(/^[-*+]\s+(.*)$/);
      if (!line) {
        last = null;
      } else if (title) {
        heading = title[1].length >= 3 ? clean(title[2]) : "";
        list = last = null;
      } else if (bullet) {
        if (!list) {
          if (heading) {
            const h = document.createElement("h3");
            h.className = "type-sub";
            h.textContent = heading;
            notes.append(h);
          }
          list = document.createElement("ul");
          notes.append(list);
        }
        last = document.createElement("li");
        last.textContent = clean(bullet[1]);
        list.append(last);
      } else if (last) {
        last.textContent += " " + clean(line);
      }
    }
    if (tag) notes.querySelector("p").textContent = tag;
    notes.hidden = !notes.querySelector("li");
  }

  async function start() {
    status.textContent = "Your download will begin automatically.";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(api, { signal: controller.signal });
      if (response.ok) {
        const release = await response.json();
        const files = (release.assets || []).filter(a =>
          a?.browser_download_url?.startsWith("https://github.com/halinskiy/qeepl-updates/releases/download/"));
        const asset = files.find(a => /^Qeepl[-.\w]*\.dmg$/i.test(a.name)) ||
          files.find(a => /^Qeepl[-.\w]*\.zip$/i.test(a.name));
        if (asset && !clicked) {
          manual.href = asset.browser_download_url;
          manual.download = asset.name;
          document.getElementById("asset-name").textContent = asset.name;
          if (/\.zip$/i.test(asset.name)) {
            document.getElementById("drag-step").textContent = "Drag the Qeepl icon into your Applications folder.";
          }
        }
        showNotes(String(release.body || ""), String(release.tag_name || "").replace(/^v/, "").trim());
      }
    } catch {
      // The static HTML already points to the release from this build.
    } finally {
      clearTimeout(timeout);
    }

    if (clicked) return;
    try {
      const frame = document.createElement("iframe");
      frame.hidden = true;
      frame.title = "Qeepl download";
      frame.src = manual.href;
      document.body.appendChild(frame);
      setTimeout(() => frame.remove(), 30000);
      status.textContent = "If your download did not start, use the link below.";
      window.plausible?.("install_auto_download_started", {
        props: { source: "install_page", asset: manual.download }
      });
    } catch {
      status.textContent = "Use the link below to download Qeepl.";
    }
  }
  start();
})();
