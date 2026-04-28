const AppState = {
  get() {
    return (
      JSON.parse(localStorage.getItem("social_app_state")) || {
        follows: {}, // { username: true/false }
        likes: {}, // { postId: true/false }
        comments: {}, // { postId: [{user: 'You', text: '...'}] }
        settings: {
          username: "ali_dev",
          email: "ali@example.com",
          private: false,
          activity: true,
        },
      }
    );
  },
  save(state) {
    localStorage.setItem("social_app_state", JSON.stringify(state));
  },
};

document.addEventListener("DOMContentLoaded", () => {
  const state = AppState.get();

  // Initialize Follow Buttons
  document.querySelectorAll(".follow-btn").forEach((btn) => {
    const username = btn.dataset.user;
    if (state.follows[username]) {
      setFollowedState(btn);
    }

    btn.addEventListener("click", () => {
      state.follows[username] = !state.follows[username];
      if (state.follows[username]) setFollowedState(btn);
      else setUnfollowedState(btn);
      AppState.save(state);
    });
  });

  // Initialize Likes
  document.querySelectorAll(".post").forEach((post) => {
    const postId = post.id;
    const likeBtn = post.querySelector(".like-btn");
    const likesCountEl = post.querySelector(".likes-count");
    if (!likeBtn || !likesCountEl) return;

    let baseLikes = parseInt(likesCountEl.innerText);

    if (state.likes[postId]) {
      likeBtn.innerText = "❤️";
      likesCountEl.innerText = baseLikes + 1 + " likes";
    }

    likeBtn.addEventListener("click", () => {
      state.likes[postId] = !state.likes[postId];
      if (state.likes[postId]) {
        likeBtn.innerText = "❤️";
        likesCountEl.innerText = baseLikes + 1 + " likes";
      } else {
        likeBtn.innerText = "🤍";
        likesCountEl.innerText = baseLikes + " likes";
      }
      AppState.save(state);
    });
  });

  // Initialize Comments
  document.querySelectorAll(".post").forEach((post) => {
    const postId = post.id;
    const input = post.querySelector(".comment-input");
    const postBtn = post.querySelector(".post-btn");
    if (!input) return;

    // Load existing comments
    if (state.comments[postId]) {
      state.comments[postId].forEach((c) =>
        renderComment(post, c.user, c.text),
      );
    }

    input.addEventListener("input", () => {
      postBtn.disabled = input.value.trim() === "";
    });

    const submitComment = () => {
      const text = input.value.trim();
      if (text) {
        const comment = { user: "You", text: text };
        if (!state.comments[postId]) state.comments[postId] = [];
        state.comments[postId].push(comment);
        renderComment(post, comment.user, comment.text);
        input.value = "";
        postBtn.disabled = true;
        AppState.save(state);
      }
    };

    postBtn.addEventListener("click", submitComment);
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") submitComment();
    });
  });

  function setFollowedState(btn) {
    btn.innerText = "Following";
    btn.classList.remove("btn-outline");
    btn.style.backgroundColor = "transparent";
    btn.style.border = "1px solid #555";
    btn.style.color = "#a0a0a0";
  }

  function setUnfollowedState(btn) {
    btn.innerText = "Follow";
    btn.classList.add("btn-outline");
    btn.style.backgroundColor = "";
    btn.style.border = "";
    btn.style.color = "";
  }

  function renderComment(post, user, text) {
    const commentsList =
      post.querySelector(".comments-list") || createCommentsList(post);
    const commentDiv = document.createElement("div");
    commentDiv.style.fontSize = "0.85rem";
    commentDiv.style.marginTop = "5px";
    commentDiv.innerHTML = `<strong>${user}</strong> ${text}`;
    commentsList.appendChild(commentDiv);
  }

  function createCommentsList(post) {
    const list = document.createElement("div");
    list.className = "comments-list";
    list.style.marginTop = "10px";
    const target = post.querySelector(".post-actions");
    if (target) target.appendChild(list);
    return list;
  }
});
