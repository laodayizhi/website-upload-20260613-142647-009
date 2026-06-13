import { H as Hls } from "./hls.js";

export function setupMoviePlayer(m3u8Url) {
    const video = document.querySelector(".movie-video");
    const overlay = document.querySelector(".play-overlay");

    if (!video || !m3u8Url) {
        return;
    }

    let ready = false;
    let hls = null;

    const attach = function () {
        if (ready) {
            return;
        }

        ready = true;

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = m3u8Url;
        } else if (Hls.isSupported()) {
            hls = new Hls({
                enableWorker: true,
                lowLatencyMode: true
            });
            hls.loadSource(m3u8Url);
            hls.attachMedia(video);
        } else {
            video.src = m3u8Url;
        }
    };

    const play = function () {
        attach();

        if (overlay) {
            overlay.classList.add("is-hidden");
        }

        const playTask = video.play();

        if (playTask && typeof playTask.catch === "function") {
            playTask.catch(function () {});
        }
    };

    if (overlay) {
        overlay.addEventListener("click", play);
    }

    video.addEventListener("click", function () {
        if (video.paused) {
            play();
        }
    });

    video.addEventListener("play", function () {
        if (overlay) {
            overlay.classList.add("is-hidden");
        }
    });

    window.addEventListener("beforeunload", function () {
        if (hls) {
            hls.destroy();
            hls = null;
        }
    });
}
