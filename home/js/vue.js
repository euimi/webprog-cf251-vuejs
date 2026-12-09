document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var profileBox = document.querySelector(".profile");

  if (profileBox) {
    var timeEl = document.createElement("p");
    timeEl.className = "profile-time";
    profileBox.appendChild(timeEl);

    var fmtTime = new Intl.DateTimeFormat("en-PH", {
      timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true
    });
    var fmtHour = new Intl.DateTimeFormat("en-PH", {
      timeZone: "Asia/Manila", hour: "numeric", hour12: false
    });

    function getGreeting() {
      var h = parseInt(fmtHour.format(new Date()), 10) % 24;
      if (h < 12) return "Good morning";
      if (h < 18) return "Good afternoon";
      return "Good evening";
    }

    function updateClock() {
      timeEl.innerHTML =
        getGreeting() + " ^_^<br><span>Manila \u00B7 " + fmtTime.format(new Date()) + "</span>";
    }

    updateClock();
    setInterval(updateClock, 1000);
  }

  /* ---------- ACTIVE NAV LINK (SCROLL-SPY) ---------- */
  var navLinks = document.querySelectorAll(".nav-links a");
  var spyItems = [];

  navLinks.forEach(function (link) {
    var id = link.getAttribute("href").slice(1);
    var section = document.getElementById(id);
    if (section) spyItems.push({ link: link, section: section });
  });

  function setActive(activeLink) {
    navLinks.forEach(function (link) {
      var on = link === activeLink;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function updateSpy() {
    var line = window.scrollY + 140;
    var current = null;

    spyItems.forEach(function (item) {
      if (item.section.getBoundingClientRect().top + window.scrollY <= line) {
        current = item.link;
      }
    });

    var atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
    if (atBottom && spyItems.length) current = spyItems[spyItems.length - 1].link;

    setActive(current);
  }

  var revealTargets = document.querySelectorAll(".main > div");

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealer.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px -8% 0px" });

    revealTargets.forEach(function (el) {
      el.classList.add("reveal");
      revealer.observe(el);
    });
  }

  /* ---------- 4. GALLERY LIGHTBOX + FILTER ---------- */
  var allPhotos = Array.prototype.slice.call(document.querySelectorAll(".gallery .gal-card img"));
  var photos = allPhotos.slice();   
  var currentPhoto = 0;

  var box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Photo viewer");
  box.innerHTML =
    '<button class="lb-close" type="button" aria-label="Close">&times;</button>' +
    '<button class="lb-nav lb-prev" type="button" aria-label="Previous photo">&#8249;</button>' +
    '<img class="lb-img" alt="">' +
    '<button class="lb-nav lb-next" type="button" aria-label="Next photo">&#8250;</button>' +
    '<p class="lb-count"></p>';
  document.body.appendChild(box);

  var lbImg = box.querySelector(".lb-img");
  var lbCount = box.querySelector(".lb-count");

  function showPhoto(i) {
    if (!photos.length) return;
    currentPhoto = (i + photos.length) % photos.length;
    lbImg.src = photos[currentPhoto].src;
    lbImg.alt = photos[currentPhoto].alt;
    lbCount.textContent = (currentPhoto + 1) + " / " + photos.length;
  }

  function openBox(i) {
    showPhoto(i);
    box.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeBox() {
    box.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  allPhotos.forEach(function (img) {
    img.tabIndex = 0;

    function open() {
      photos = allPhotos.filter(function (p) {
        return !p.closest(".gal-card").classList.contains("is-hidden");
      });
      openBox(photos.indexOf(img));
    }

    img.addEventListener("click", open);
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter") open();
    });
  });

  box.querySelector(".lb-close").addEventListener("click", closeBox);
  box.querySelector(".lb-prev").addEventListener("click", function (e) {
    e.stopPropagation();
    showPhoto(currentPhoto - 1);
  });
  box.querySelector(".lb-next").addEventListener("click", function (e) {
    e.stopPropagation();
    showPhoto(currentPhoto + 1);
  });

  box.addEventListener("click", function (e) {
    if (e.target === box) closeBox();
  });

  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("is-open")) return;
    if (e.key === "Escape") closeBox();
    if (e.key === "ArrowLeft") showPhoto(currentPhoto - 1);
    if (e.key === "ArrowRight") showPhoto(currentPhoto + 1);
  });

  var galGrid = document.getElementById("galGrid");
  var galFilters = document.querySelectorAll(".gal-filter");

  galFilters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.classList.contains("active") || !galGrid) return;

      galFilters.forEach(function (b) { b.classList.toggle("active", b === btn); });
      var cat = btn.getAttribute("data-cat");

      galGrid.classList.add("is-changing");
      setTimeout(function () {
        document.querySelectorAll(".gal-card").forEach(function (c) {
          c.classList.toggle("is-hidden", cat !== "all" && c.getAttribute("data-cat") !== cat);
        });
        galGrid.scrollTop = 0;
        galGrid.classList.remove("is-changing");
      }, reduceMotion ? 0 : 180);
    });
  });

  /* ---------- BACK-TO-TOP BUTTON ---------- */
  var topBtn = document.createElement("button");
  topBtn.className = "to-top";
  topBtn.type = "button";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.innerHTML = "&#9829;";
  document.body.appendChild(topBtn);

  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  function updateTopBtn() {
    topBtn.classList.toggle("is-shown", window.scrollY > 300);
  }

  /* ---------- SCROLL EVENTS ---------- */
  var ticking = false;

  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateSpy();
      updateTopBtn();
      ticking = false;
    });
  }, { passive: true });

  updateSpy();
  updateTopBtn();

  /* ---------- 6. TAB TITLE ---------- */
  var originalTitle = document.title;

  document.addEventListener("visibilitychange", function () {
    document.title = document.hidden ? "come back soon \u2661" : originalTitle;
  });


  const playlists = [
    {
      name: "cherish ഒ",
      caption: "sunset & moonrise, i'll like you ♡",
      songs: [
        { title: "do the dance ♡ illit", url: "https://www.youtube.com/watch?v=negtrQu5mTA", alt: ["https://www.youtube.com/watch?v=jNT_1EJ8FBQ"] },
        { title: "jellyous ♡ illit", url: "https://www.youtube.com/watch?v=GkG60kISnfc", alt: ["https://www.youtube.com/watch?v=xungDT6zp5Y", "https://www.youtube.com/watch?v=dIKOLLTsPTI", "https://www.youtube.com/watch?v=Aq0_UoDmKbE"] },
        { title: "magnetic ♡ illit", url: "https://www.youtube.com/watch?v=Vk5-c_v4gMU", alt: ["https://www.youtube.com/watch?v=Io-emStnpno"] },
        { title: "tick tack ♡ illit", url: "https://www.youtube.com/watch?v=-nEGVrzPaiU", alt: ["https://www.youtube.com/watch?v=1yMzV0NdB9g", "https://www.youtube.com/watch?v=-6UMreWvbos"] },
        { title: "i'll like you ♡ illit", url: "https://www.youtube.com/watch?v=mBwsI9yRlpY", alt: ["https://www.youtube.com/watch?v=BTRIYKW3wbw"] },
        { title: "not cute anymore ♡ illit", url: "https://www.youtube.com/watch?v=x_RYZsOfpKY", alt: ["https://www.youtube.com/watch?v=NmGn7OE1CEI"] }
      ]
    }
  ];

  let currentPlaylist = 0;   
  let playingPlaylist = 0;  
  let currentSong = 0;

  const $ = id => document.getElementById(id);
  const audio = $("audioPlayer");
  const playBtn = $("playBtn"), prevBtn = $("prevBtn"), nextBtn = $("nextBtn"), expandBtn = $("expandBtn");
  const miniSongTitle = $("miniSongTitle"), miniSongArtist = $("miniSongArtist"), miniCover = $("miniCover");
  const musicLightbox = $("musicLightbox"), closeMusicPopup = $("closeMusicPopup");
  const playlistPage = $("playlistPage"), songPage = $("songPage"), playlistGrid = $("playlistGrid");
  const selectedPlaylistCover = $("selectedPlaylistCover"), selectedPlaylistTitle = $("selectedPlaylistTitle"), selectedPlaylistCaption = $("selectedPlaylistCaption");
  const songList = $("songList"), backToPlaylists = $("backToPlaylists");
  const popupPrevBtn = $("popupPrevBtn"), popupPlayBtn = $("popupPlayBtn"), popupNextBtn = $("popupNextBtn");
  const progressBar = $("progressBar"), currentTime = $("currentTime"), durationTime = $("durationTime");

  const FALLBACK_IMG = "this.onerror=null;this.src='cover.jpg'";

  let engine = "none";        
  let ytPlayer = null;
  let ytReady = false;
  let pendingLoad = null;      
  let currentSongName = "";
  let progressTimer = null;
  let candidateIds = [];       
  let candIdx = 0;
  let lastAutoplay = false;

  audio.preload = "auto";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getVideoId(value) {
    const s = (value || "").trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    const m = s.match(/(?:[?&]v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/);
    return m ? m[1] : "";
  }

  function songSource(song) {
    const ids = [song.url].concat(song.alt || []).map(getVideoId).filter(Boolean);
    if (ids.length) return { type: "yt", id: ids[0], ids: ids };
    if (song.file) return { type: "audio", file: song.file };
    return null;
  }

  function thumb(id) { return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"; }

  function songCover(song) {
    if (song.cover) return song.cover;
    const src = songSource(song);
    return src && src.type === "yt" ? thumb(src.id) : "cover.jpg";
  }

  function playlistCover(playlist) {
    if (playlist.cover) return playlist.cover;
    for (let i = 0; i < playlist.songs.length; i++) {
      const src = songSource(playlist.songs[i]);
      if (src && src.type === "yt") return thumb(src.id);
    }
    return "cover.jpg";
  }

  function splitSongTitle(title) {
    const [name, artist = ""] = title.split("♡");
    return { name: name.trim(), artist: artist.trim() };
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || Number.isNaN(seconds)) return "0:00";
    return Math.floor(seconds / 60) + ":" + Math.floor(seconds % 60).toString().padStart(2, "0");
  }

  function isPlaying() {
    if (engine === "audio") return !audio.paused;
    if (engine === "yt") return ytReady && ytPlayer && ytPlayer.getPlayerState && ytPlayer.getPlayerState() === 1;
    return false;
  }

  function updatePlayButtons() {
    const icon = isPlaying() ? "\u23F8" : "\u25B6";
    playBtn.textContent = icon;
    popupPlayBtn.textContent = icon;
  }

  function resetProgress() {
    progressBar.value = 0;
    progressBar.style.setProperty("--progress", "0%");
    currentTime.textContent = "0:00";
    durationTime.textContent = "0:00";
  }

  function updateProgress() {
    let cur = 0, dur = 0;
    if (engine === "audio") {
      cur = audio.currentTime; dur = audio.duration;
    } else if (engine === "yt" && ytReady && ytPlayer.getDuration) {
      cur = ytPlayer.getCurrentTime(); dur = ytPlayer.getDuration();
    }
    if (!dur || !isFinite(dur)) return;
    const progress = (cur / dur) * 100;
    progressBar.value = progress;
    progressBar.style.setProperty("--progress", progress + "%");
    currentTime.textContent = formatTime(cur);
    durationTime.textContent = formatTime(dur);
  }

  function startProgressTimer() {
    stopProgressTimer();
    progressTimer = setInterval(updateProgress, 500);
  }

  function stopProgressTimer() {
    if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
  }

  function switchEngine(next) {
    if (engine === next) return;
    const prev = engine;
    engine = next;
    stopProgressTimer();
    if (prev === "yt" && ytReady) { try { ytPlayer.stopVideo(); } catch (e) {} }
    if (prev === "audio") { audio.pause(); audio.removeAttribute("src"); audio.load(); }
    if (next !== "yt") pendingLoad = null;
  }

  function loadSong(index, playlistIndex, autoplay) {
    if (playlistIndex === undefined) playlistIndex = playingPlaylist;
    const songs = playlists[playlistIndex].songs;
    playingPlaylist = playlistIndex;
    currentSong = (index + songs.length) % songs.length;

    const song = songs[currentSong];
    const { name, artist } = splitSongTitle(song.title);
    const src = songSource(song);

    currentSongName = name;
    miniSongArtist.textContent = artist;
    miniCover.style.display = "";
    miniCover.src = songCover(song);
    resetProgress();
    updateActiveSong();

    if (!src) {
      switchEngine("none");
      miniSongTitle.textContent = name;
      miniSongArtist.textContent = (artist ? artist + " \u00B7 " : "") + "no link yet \u2661";
      updatePlayButtons();
      return;
    }

    miniSongTitle.textContent = name;

    if (src.type === "audio") {
      switchEngine("audio");
      audio.src = encodeURI(src.file);
      audio.load();
      if (autoplay) playAudio();
    } else {
      switchEngine("yt");
      candidateIds = src.ids; candIdx = 0; lastAutoplay = !!autoplay;
      if (!ytReady) { pendingLoad = { id: src.id, autoplay: !!autoplay }; }
      else if (autoplay) ytPlayer.loadVideoById(src.id);
      else ytPlayer.cueVideoById(src.id);
    }
    updatePlayButtons();
  }

  function playAudio() {
    const p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch(function (err) {
        console.error("Hindi ma-play ang audio:", audio.src, err);
        if (err && err.name === "NotAllowedError") miniSongTitle.textContent = "click play again \u2661";
        else if (err && err.name === "NotSupportedError") miniSongTitle.textContent = "file not found \u2661";
        updatePlayButtons();
      });
    }
  }

  function togglePlay() {
    if (engine === "none") return;
    if (engine === "audio") {
      if (audio.paused) playAudio(); else audio.pause();
      return;
    }
    if (location.protocol === "file:") {
      miniSongTitle.textContent = "use live server / host it \u2661";
      return;
    }
    if (!ytReady) {
      if (pendingLoad) pendingLoad.autoplay = true;
      miniSongTitle.textContent = "loading \u2661";
      return;
    }
    if (isPlaying()) ytPlayer.pauseVideo();
    else { lastAutoplay = true; ytPlayer.playVideo(); }
  }

  function stepSong(dir) {
    const songs = playlists[playingPlaylist].songs;
    const n = songs.length;
    for (let i = 1; i <= n; i++) {
      const idx = (((currentSong + dir * i) % n) + n) % n;
      if (songSource(songs[idx])) { loadSong(idx, playingPlaylist, true); return; }
    }
  }

  function nextSong() { loadSong(currentSong + 1, playingPlaylist, true); }
  function prevSong() { loadSong(currentSong - 1, playingPlaylist, true); }
  function autoNext() { stepSong(1); }

  /* ----- YouTube player ----- */
  function onPlayerReady() {
    ytReady = true;
    if (pendingLoad) {
      if (pendingLoad.autoplay) ytPlayer.loadVideoById(pendingLoad.id);
      else ytPlayer.cueVideoById(pendingLoad.id);
      pendingLoad = null;
    }
    updatePlayButtons();
  }

  function onPlayerStateChange(e) {
    if (engine !== "yt") return;
    // 0 = ended, 1 = playing, 2 = paused, 3 = buffering, 5 = cued
    if (e.data === 1) {
      miniSongTitle.textContent = currentSongName;
      startProgressTimer();
    } else {
      stopProgressTimer();
      if (e.data === 2) updateProgress();
    }
    if (e.data === 0) autoNext();
    updatePlayButtons();
  }

  function onPlayerError(e) {
    if (engine !== "yt") return;
    console.error("YouTube player error:", e.data, "video:", candidateIds[candIdx]);
    // bawal i-embed / hindi mahanap -> subukan ang susunod na link ng parehong kanta
    if ([2, 100, 101, 150].indexOf(e.data) !== -1 && candIdx + 1 < candidateIds.length) {
      candIdx++;
      if (lastAutoplay) ytPlayer.loadVideoById(candidateIds[candIdx]);
      else ytPlayer.cueVideoById(candidateIds[candIdx]);
      return;
    }
    if (e.data === 153) miniSongTitle.textContent = "use live server / host it \u2661";
    else if (e.data === 101 || e.data === 150) miniSongTitle.textContent = "can't embed this one \u2661";
    else if (e.data === 100) miniSongTitle.textContent = "video not found \u2661";
    else miniSongTitle.textContent = "check the link \u2661";
    stopProgressTimer();
    updatePlayButtons();
  }

  function createPlayer() {
    var vars = { controls: 0, playsinline: 1, rel: 0, modestbranding: 1, disablekb: 1 };
    if (location.protocol === "http:" || location.protocol === "https:") vars.origin = location.origin;
    ytPlayer = new YT.Player("ytPlayer", {
      width: "200",
      height: "200",
      playerVars: vars,
      events: { onReady: onPlayerReady, onStateChange: onPlayerStateChange, onError: onPlayerError }
    });
  }

  const hasYouTubeSongs = playlists.some(p => p.songs.some(s => getVideoId(s.url)));

  if (hasYouTubeSongs) {
    if (window.YT && window.YT.Player) {
      createPlayer();
    } else {
      window.onYouTubeIframeAPIReady = createPlayer;
      var ytScript = document.createElement("script");
      ytScript.src = "https://www.youtube.com/iframe_api";
      ytScript.onerror = function () { if (engine === "yt") miniSongTitle.textContent = "can't reach youtube \u2661"; };
      document.head.appendChild(ytScript);
    }

    setTimeout(function () {
      if (!ytReady && engine === "yt") {
        console.error("YouTube player hindi nag-ready. Check: adblock, internet, o file:// ang gamit.");
        miniSongTitle.textContent = "youtube didn't load \u2661";
      }
    }, 7000);
  }

  /* ----- mp3 player events ----- */
  audio.addEventListener("timeupdate", function () { if (engine === "audio") updateProgress(); });
  audio.addEventListener("loadedmetadata", function () { if (engine === "audio") updateProgress(); });
  audio.addEventListener("play", updatePlayButtons);
  audio.addEventListener("pause", updatePlayButtons);
  audio.addEventListener("playing", function () { if (engine === "audio") miniSongTitle.textContent = currentSongName; });
  audio.addEventListener("ended", function () { if (engine === "audio") autoNext(); });
  audio.addEventListener("error", function () {
    if (engine !== "audio") return;
    console.error("Hindi ma-load ang audio:", audio.src, audio.error);
    miniSongTitle.textContent = "file not found \u2661";
    updatePlayButtons();
  });

  /* ----- popup ----- */
  function fadePage(page) {
    page.classList.remove("musicPageFade");
    void page.offsetWidth;
    page.classList.add("musicPageFade");
  }

  function showPlaylists() {
    playlistPage.style.display = "block";
    songPage.style.display = "none";
    songList.innerHTML = "";
    playlistGrid.innerHTML = "";

    playlists.forEach((playlist, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "playlistCard";
      card.innerHTML = `<img src="${esc(playlistCover(playlist))}" alt="" onerror="${FALLBACK_IMG}"><span>${esc(playlist.name)}</span>`;
      card.addEventListener("click", () => { currentPlaylist = index; showSongs(); });
      playlistGrid.appendChild(card);
    });

    fadePage(playlistPage);
  }

  function showSongs() {
    const playlist = playlists[currentPlaylist];
    playlistPage.style.display = "none";
    songPage.style.display = "flex";

    selectedPlaylistCover.onerror = function () { this.onerror = null; this.src = "cover.jpg"; };
    selectedPlaylistCover.src = playlistCover(playlist);
    selectedPlaylistTitle.textContent = playlist.name;
    selectedPlaylistCaption.textContent = playlist.caption;
    songList.innerHTML = "";

    playlist.songs.forEach((song, index) => {
      const { name, artist } = splitSongTitle(song.title);
      const hasSource = !!songSource(song);
      const songButton = document.createElement("button");
      songButton.type = "button";
      songButton.className = "songButton";
      if (!hasSource) songButton.style.opacity = "0.45";
      songButton.innerHTML = `<img src="${esc(songCover(song))}" alt="" onerror="${FALLBACK_IMG}"><span class="songName">${esc(name)}</span><span class="songArtist">${esc(artist)}</span>`;
      songButton.addEventListener("click", () => { loadSong(index, currentPlaylist, true); });
      songList.appendChild(songButton);
    });

    updateActiveSong();
    fadePage(songPage);
  }

  function updateActiveSong() {
    document.querySelectorAll(".songButton").forEach((button, index) => {
      button.classList.toggle("activeSong", currentPlaylist === playingPlaylist && index === currentSong);
    });
  }

  function openMusicBox() { showPlaylists(); musicLightbox.style.display = "flex"; }

  function closeMusicBox() {
    musicLightbox.classList.add("musicClosing");
    setTimeout(() => {
      musicLightbox.style.display = "none";
      musicLightbox.classList.remove("musicClosing");
    }, 250);
  }

  function seekSong() {
    if (engine === "audio") {
      if (!isFinite(audio.duration)) return;
      audio.currentTime = (progressBar.value / 100) * audio.duration;
    } else if (engine === "yt" && ytReady && ytPlayer.getDuration) {
      const dur = ytPlayer.getDuration();
      if (dur) ytPlayer.seekTo((progressBar.value / 100) * dur, true);
    }
  }

  playBtn.addEventListener("click", togglePlay);
  popupPlayBtn.addEventListener("click", togglePlay);
  nextBtn.addEventListener("click", nextSong);
  popupNextBtn.addEventListener("click", nextSong);
  prevBtn.addEventListener("click", prevSong);
  popupPrevBtn.addEventListener("click", prevSong);
  expandBtn.addEventListener("click", openMusicBox);
  closeMusicPopup.addEventListener("click", closeMusicBox);
  backToPlaylists.addEventListener("click", showPlaylists);
  musicLightbox.addEventListener("click", e => { if (e.target === musicLightbox) closeMusicBox(); });
  progressBar.addEventListener("input", seekSong);

  (function pickStart() {
    for (let p = 0; p < playlists.length; p++) {
      for (let s = 0; s < playlists[p].songs.length; s++) {
        if (songSource(playlists[p].songs[s])) { loadSong(s, p, false); return; }
      }
    }
    loadSong(0, 0, false);
  })();
  updatePlayButtons();

  /* ---------- 8. "TODAY" CALENDAR ---------- */
  var calGrid = document.getElementById("calGrid");
  var calTitle = document.getElementById("calTitle");
  var calPrev = document.getElementById("calPrev");
  var calNext = document.getElementById("calNext");

  if (calGrid && calTitle) {
    var months = ["January", "February", "March", "April", "May", "June",
                  "July", "August", "September", "October", "November", "December"];
    var dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());

    var todayY = 0, todayM = 0, todayD = 0;
    parts.forEach(function (p) {
      if (p.type === "year") todayY = parseInt(p.value, 10);
      if (p.type === "month") todayM = parseInt(p.value, 10) - 1;
      if (p.type === "day") todayD = parseInt(p.value, 10);
    });

    var viewY = todayY;
    var viewM = todayM;

    function makeCell(cls, text) {
      var d = document.createElement("div");
      d.className = cls;
      d.textContent = text;
      return d;
    }

    function renderCalendar() {
      calGrid.innerHTML = "";

      var isThisMonth = viewY === todayY && viewM === todayM;
      calTitle.textContent = (isThisMonth ? todayD + " " : "") + months[viewM] + " " + viewY;

      dows.forEach(function (name) { calGrid.appendChild(makeCell("cal-dow", name)); });

      var firstDow = new Date(viewY, viewM, 1).getDay();
      var daysInMonth = new Date(viewY, viewM + 1, 0).getDate();
      var daysInPrev = new Date(viewY, viewM, 0).getDate();

      for (var i = 0; i < 42; i++) {
        var n = i - firstDow + 1;
        if (n < 1) {
          calGrid.appendChild(makeCell("cal-day is-other", daysInPrev + n));
        } else if (n > daysInMonth) {
          calGrid.appendChild(makeCell("cal-day is-other", n - daysInMonth));
        } else {
          var cls = "cal-day" + (isThisMonth && n === todayD ? " is-today" : "");
          calGrid.appendChild(makeCell(cls, n));
        }
      }
    }

    function shiftMonth(step) {
      viewM += step;
      if (viewM < 0) { viewM = 11; viewY--; }
      if (viewM > 11) { viewM = 0; viewY++; }
      renderCalendar();
    }

    if (calPrev) calPrev.addEventListener("click", function () { shiftMonth(-1); });
    if (calNext) calNext.addEventListener("click", function () { shiftMonth(1); });

    renderCalendar();
  }

  /* ---------- 9. SNOOPY CURSOR ANIMATION ---------- */
  if (!reduceMotion && !window.matchMedia("(hover: none)").matches) {
    var CUR_DIR = "cursors/";
    var CUR_ANIMS = {
      "default":  [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0], 166, 0, 0, "auto"],
      "pointer":  [[0, 1, 2, 3], 166, 0, 0, "pointer"],
      "help":     [[0, 1, 2, 3, 4, 4, 4, 4, 5, 6, 7, 0, 0], 166, 0, 0, "help"],
      "wait":     [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], 83, 15, 14, "wait"],
      "progress": [[0, 1, 2, 3, 4, 5, 6], 166, 0, 0, "progress"]
    };

    ["help", "wait", "progress"].forEach(function (n) {
      if (!document.querySelector(".cursor-" + n)) delete CUR_ANIMS[n];
    });

    var curRoot = document.documentElement;
    var curState = {};

    Object.keys(CUR_ANIMS).forEach(function (name) {
      var seen = {};
      CUR_ANIMS[name][0].forEach(function (f) {
        if (seen[f]) return;
        seen[f] = true;
        new Image().src = CUR_DIR + name + "-" + f + ".png";
      });
      curState[name] = { step: 0, last: 0 };
    });

    function curTick(now) {
      if (!document.hidden) {
        Object.keys(CUR_ANIMS).forEach(function (name) {
          var a = CUR_ANIMS[name], s = curState[name];
          if (now - s.last < a[1]) return;
          s.last = now;
          s.step = (s.step + 1) % a[0].length;
          curRoot.style.setProperty(
            "--c-" + name,
            'url("' + CUR_DIR + name + "-" + a[0][s.step] + '.png") ' + a[2] + " " + a[3] + ", " + a[4]
          );
        });
      }
      window.requestAnimationFrame(curTick);
    }

    window.requestAnimationFrame(curTick);
  }
});


  const app = Vue.createApp({
   data() {
    return {
     message: "CSS and Javascript in their own folders/files"
    }
   }
  })
  
  app.mount('#app')

const app = Vue.createApp({
  data() {
    return {
      manyFoods: [
        {name: 'Burrito', url: 'img_burrito.svg'},
        {name: 'Salad', url: 'img_salad.svg'},
        {name: 'Cake', url: 'img_cake.svg'},
        {name: 'Soup', url: 'img_soup.svg'},
        {name: 'Fish', url: 'img_fish.svg'},
        {name: 'Pizza', url: 'img_pizza.svg'},
        {name: 'Rice', url: 'img_rice.svg'}
      ]
    }
  }
})

app.mount('#app')
