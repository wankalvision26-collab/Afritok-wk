const AFRITOK_BUCKET = "afritok-videos";
const AFRITOK_MAX_BYTES = 50 * 1024 * 1024;

// PUBLICATION DES VIDÉOS ET IMAGES
async function uploadAndCreatePost({ file, title, location }) {
  const sb = window.afritokSb;

  if (!sb) {
    throw new Error("Client Supabase non initialisé.");
  }

  const { data: { session }, error: authErr } =
    await sb.auth.getSession();

  if (authErr || !session) {
    throw new Error("Connecte-toi d'abord pour publier.");
  }

  if (!file) {
    throw new Error("Choisis une vidéo ou une image.");
  }

  if (file.size > AFRITOK_MAX_BYTES) {
    throw new Error("Fichier trop lourd. Maximum 50 MB.");
  }

  const ext = (file.name.split(".").pop() || "mp4").toLowerCase();

  const safeExt = [
    "mp4", "webm", "mov",
    "jpg", "jpeg", "png", "webp"
  ].includes(ext) ? ext : "mp4";

  const storagePath =
    `videos/${session.user.id}/${Date.now()}.${safeExt}`;

  // ENVOI VERS SUPABASE STORAGE
  const { error: upErr } = await sb.storage
    .from(AFRITOK_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false
    });

  if (upErr) throw upErr;

  // RÉCUPÉRATION DE L'URL
  const { data: pub } = sb.storage
    .from(AFRITOK_BUCKET)
    .getPublicUrl(storagePath);

  // ENREGISTREMENT DANS LA TABLE POSTS
  const { data: post, error: insErr } = await sb
    .from("posts")
    .insert({
      user_id: session.user.id,
      video_url: pub.publicUrl,
      caption: (title || "Publication AFRITOK WK").trim(),
      location: (location || "Goma").trim()
    })
    .select()
    .single();

  if (insErr) throw insErr;

  return post;
}


// LECTURE VIDÉO OPTIMISÉE POUR LA 4G
function init4GFeedObserver() {
  const videos = document.querySelectorAll(
    "video[data-afritok-feed]"
  );

  if (!videos.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;

        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.65 }
  );

  videos.forEach((video) => {
    video.preload = "metadata";
    video.playsInline = true;
    video.muted = true;

    observer.observe(video);
  });
}


// EXPOSITION DU MODULE AFRITOK
window.AFRITOK_MEDIA = {
  uploadAndCreatePost,
  init4GFeedObserver
};// LECTURE VIDÉO OPTIMISÉE POUR LA 4G
function init4GFeedObserver() {
  const videos = document.querySelectorAll(
    "video[data-afritok-feed]"
  );

  if (!videos.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;

        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.65 }
  );

  videos.forEach((video) => {
    video.preload = "metadata";
    video.playsInline = true;
    video.muted = true;

    observer.observe(video);
  });
}

// EXPOSITION DU MODULE AFRITOK
window.AFRITOK_MEDIA = {
  uploadAndCreatePost,
  init4GFeedObserver
};