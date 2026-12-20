const bootAudio = document.getElementById("au");
const bootPlay = document.getElementById("bootPlay");
const reportBootAudioError = (error) => {
	console.warn("Autoplay Kuning diblokir browser:", error);
	bootPlay.hidden = false;
	document.getElementById("bst").textContent = "Izinkan musik untuk melanjutkan";
};
window.startBootMusic = () =>
	bootAudio
		.play()
		.then(() => {
			bootPlay.hidden = true;
		})
		.catch(reportBootAudioError);
bootPlay.addEventListener("click", window.startBootMusic);
bootAudio.play().catch(reportBootAudioError);

const $ = (s) => document.querySelector(s),
	$$ = (s) => [...document.querySelectorAll(s)];
$("#yr").textContent = new Date().getFullYear();
// nav
$("#burger").onclick = (e) => {
	const o = $("#nav").classList.toggle("open");
	e.currentTarget.setAttribute("aria-expanded", o);
};
$$("nav a").forEach((a) => (a.onclick = () => $("#nav").classList.remove("open")));
// reveal + counters
const io = new IntersectionObserver(
	(es) =>
		es.forEach((e) => {
			if (e.isIntersecting) {
				e.target.classList.add("in");
				io.unobserve(e.target);
			}
		}),
	{ threshold: 0.15 },
);
$$(".rv").forEach((el, i) => {
	el.style.transitionDelay = (i % 3) * 90 + "ms";
	io.observe(el);
});
new IntersectionObserver(
	(es, o) => {
		if (es[0].isIntersecting) {
			$$("[data-n]").forEach((b) => {
				const n = +b.dataset.n;
				let i = 0;
				const t = setInterval(() => {
					b.textContent = ++i;
					if (i >= n) clearInterval(t);
				}, 220);
			});
			o.disconnect();
		}
	},
	{ threshold: 0.5 },
).observe($("#stats"));
// page router: one page at a time
const pages = $$(".page"),
	ids = pages.map((p) => p.id),
	titles = {
		home: "Home",
		about: "Tentang",
		project: "Karya",
		certificates: "Sertifikat",
		feedback: "Feedback",
		contact: "Kontak",
	};
let cur = null,
	busy = false,
	swapped = false;
const tide = $("#tide"),
	layers = $$(".tl"),
	lab = $("#tlab"),
	RM = matchMedia("(prefers-reduced-motion:reduce)");
const homeWaveMotion = $(".wave-motion");
if (homeWaveMotion && !RM.matches) homeWaveMotion.beginElement();
function show(id) {
	pages.forEach((p) => p.classList.toggle("active", p.id === id));
	$$("nav a").forEach((a) => a.classList.toggle("on", a.hash === "#" + id));
	document.title = (id === "home" ? "" : titles[id] + " · ") + "Yagsya Kasep";
	scrollTo(0, 0);
}
const mv = (el, a, b, d, dl) =>
	el.animate([{ transform: `translateY(${a}px)` }, { transform: `translateY(${b}px)` }], {
		duration: d,
		delay: dl,
		easing: "cubic-bezier(.65,0,.35,1)",
		fill: "both",
	}).finished;
const fade = (a, b, d, dl = 0) =>
	lab.animate([{ opacity: a }, { opacity: b }], { duration: d, delay: dl, fill: "both" }).finished;
async function wave(label, cb) {
	busy = true;
	swapped = false;
	const H = innerHeight,
		T = H + 120;
	$("#tlt").textContent = label || titles[cur];
	tide.style.visibility = "visible";
	await Promise.all([...layers.map((l, i) => mv(l, H, -120, 800, i * 110)), fade(0, 1, 350, 520)]);
	cb && cb();
	show(cur);
	swapped = true;
	await Promise.all([...layers.map((l, i) => mv(l, -120, -T, 800, (2 - i) * 110)), fade(1, 0, 300)]);
	tide.style.visibility = "hidden";
	busy = false;
}
function route() {
	const id = ids.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
	if (id === cur) return;
	const first = cur === null;
	cur = id;
	if (first || RM.matches) return show(id);
	if (busy) {
		swapped ? show(id) : ($("#tlt").textContent = titles[id]);
		return;
	}
	wave();
}
addEventListener("hashchange", route);
route();
// filter
$$(".filters button").forEach(
	(b) =>
		(b.onclick = () => {
			$$(".filters button").forEach((x) => x.classList.toggle("on", x === b));
			let n = 0;
			$$(".proj").forEach((p) => {
				const ok = b.dataset.f === "all" || p.dataset.c === b.dataset.f;
				p.style.display = ok ? "" : "none";
				n += ok;
			});
			$("#pcount").textContent = n + " proyek";
		}),
);
// lightbox
$$(".cert").forEach(
	(c) =>
		(c.onclick = () => {
			$("#lbi").src = c.dataset.img;
			$("#lb").showModal();
		}),
);
$("#lb").onclick = (e) => {
	if (e.target.id === "lb") e.target.close();
};
// music
const songs = [
	["Kuning", "RumahSakit", "lagu1"],
	["Sambutlah", "The Jeblogs", "lagu2"],
	["You", "Lany", "lagu3"],
];
let si = 0;
const au = $("#au");
const load = () => {
	const src = `assets/audio/${songs[si][2]}.mp3`;
	if (au.getAttribute("src") !== src) {
		au.src = src;
		au.load();
	}
	$("#tt").textContent = songs[si][0];
	$("#ta").textContent = songs[si][1];
};
load();
const play = () =>
	au
		.play()
		.then(() => ($("#pp").textContent = "❚❚"))
		.catch(() => {});
$("#mt").onclick = (e) => {
	const o = $("#panel").classList.toggle("open");
	e.currentTarget.setAttribute("aria-expanded", o);
};
$("#pp").onclick = () => (au.paused ? play() : (au.pause(), ($("#pp").textContent = "▶")));
$("#nx").onclick = () => {
	si = (si + 1) % 3;
	load();
	play();
};
$("#pv").onclick = () => {
	si = (si + 2) % 3;
	load();
	play();
};
au.onended = $("#nx").onclick;
// feedback
const sb = supabase.createClient(
	"https://smmaxhgdlcvtyhhafzgn.supabase.co",
	"sb_publishable_E5nORpDLexBc6nksK5KIMQ_iC_TAdXk",
);
let rating = 5,
	admin = false;
const st = $("#stars");
const paint = () => [...st.children].forEach((b, i) => b.classList.toggle("on", i < rating));
for (let i = 1; i <= 5; i++) {
	const b = document.createElement("button");
	b.type = "button";
	b.textContent = "★";
	b.setAttribute("aria-label", i + " bintang");
	b.onclick = () => {
		rating = i;
		paint();
	};
	st.append(b);
}
paint();
async function render() {
	const { data, error } = await sb
		.from("feedbacks")
		.select("id,name,message,rating,created_at")
		.order("created_at", { ascending: false })
		.limit(30);
	const L = $("#list");
	L.replaceChildren();
	if (error || !data.length) {
		L.innerHTML =
			'<p class="msg">' +
			(error ? "Feedback belum bisa dimuat." : "Belum ada feedback. Jadilah yang pertama!") +
			"</p>";
		return;
	}
	data.forEach((f) => {
		const d = document.createElement("div");
		d.className = "fbi";
		const n = document.createElement("b");
		n.textContent = f.name;
		const s = document.createElement("small");
		s.textContent =
			" · " + "★".repeat(f.rating || 0) + " · " + new Date(f.created_at).toLocaleDateString("id-ID");
		const p = document.createElement("p");
		p.textContent = f.message;
		if (admin) {
			const x = document.createElement("button");
			x.textContent = "Hapus";
			x.onclick = async () => {
				if (confirm("Hapus feedback ini?")) {
					await sb.from("feedbacks").delete().eq("id", f.id);
					render();
				}
			};
			d.append(x);
		}
		d.append(n, s, p);
		L.append(d);
	});
}
$("#ff").onsubmit = async (e) => {
	e.preventDefault();
	const f = new FormData(e.target),
		m = $("#fmsg");
	m.textContent = "Mengirim…";
	const { error } = await sb
		.from("feedbacks")
		.insert({ name: f.get("name").trim(), message: f.get("message").trim(), rating });
	m.textContent = error ? "Gagal mengirim, coba lagi." : "Terima kasih atas masukanmu!";
	if (!error) {
		e.target.reset();
		render();
	}
};
const syncAdmin = (s) => {
	admin = !!s;
	$("#adm").textContent = admin ? "Logout admin" : "Login admin";
	render();
};
sb.auth.getSession().then(({ data }) => syncAdmin(data.session));
$("#adm").onclick = async () => {
	if (admin) {
		await sb.auth.signOut();
		syncAdmin(null);
	} else $("#ad").showModal();
};
$("#af").onsubmit = async (e) => {
	e.preventDefault();
	const f = new FormData(e.target);
	const { data, error } = await sb.auth.signInWithPassword({
		email: f.get("email"),
		password: f.get("password"),
	});
	if (error) $("#amsg").textContent = "Login gagal.";
	else {
		$("#ad").close();
		e.target.reset();
		syncAdmin(data.session);
	}
};
$("#ad").onclick = (e) => {
	if (e.target.id === "ad") e.target.close();
};
// loading screen: progress follows the first 15 seconds of the opening song
(function () {
	const W = 560,
		y = (x) => 52 + 20 * Math.sin((x / W) * Math.PI * 5),
		B = $("#boot"),
		sf = $("#bsf"),
		sv = $("#bsv"),
		au = $("#au"),
		bootPlay = $("#bootPlay"),
		duration = 15,
		msgs = [
			[25, "Cek ombak…"],
			[55, "Angin pas, ombak rapi"],
			[85, "Ombak lagi naik"],
			[100, "Siap berselancar!"],
		];
	let d = "M0," + y(0);
	for (let x = 6; x <= W; x += 6) d += " L" + x + "," + y(x);
	$("#bw0").setAttribute("d", d);
	$("#bw1").setAttribute("d", d);
	$("#bw2").setAttribute("d", d);
	$("#bw2").style.transform = "translateY(18px)";
	let p = 0,
		fin = false;
	au.addEventListener("error", () => {
		$("#bst").textContent = "Lagu tidak dapat dimuat";
		bootPlay.hidden = false;
	});
	function end() {
		const sun = $(".sun"),
			cb = () => {
				document.documentElement.classList.remove("loading");
				B.remove();
				if (sun) {
					sun.style.animation = "none";
					sun.offsetWidth;
					sun.style.animation = "";
				}
			};
		RM.matches ? cb() : wave("Selamat datang", cb);
	}
	(function tick() {
		p = Math.min(100, (au.currentTime / duration) * 100);
		const x = (p / 100) * W,
			w = sv.getBoundingClientRect().width || W,
			dy = (y(Math.min(x + 3, W)) - y(Math.max(x - 3, 0))) / 6;
		sf.style.left = p + "%";
		sf.style.top = y(x) + "px";
		sf.style.rotate = Math.atan2(dy, w / W) * 0.9 + "rad";
		$("#bw1").setAttribute("stroke-dashoffset", 100 - p);
		$("#bpc").textContent = Math.round(p) + "%";
		if (!au.paused && p < 100) $("#bst").textContent = msgs.find((m) => p < m[0])[1];
		if (au.currentTime >= duration && !fin) {
			fin = true;
			p = 100;
			$("#bpc").textContent = "100%";
			$("#bw1").setAttribute("stroke-dashoffset", 0);
			$("#bst").textContent = msgs[3][1];
			requestAnimationFrame(end);
		} else requestAnimationFrame(tick);
	})();
})();
