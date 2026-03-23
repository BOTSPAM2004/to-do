import {
  addDoc,
  auth,
  collection,
  db,
  deleteDoc,
  doc,
  getDocs,
  googleProvider,
  hasValidConfig,
  onAuthStateChanged,
  query,
  serverTimestamp,
  signInWithPopup,
  signOut,
  updateDoc,
  where,
} from "./firebase.js";

const googleLoginButton = document.getElementById("googleLoginButton");
const logoutButton = document.getElementById("logoutButton");
const userProfile = document.getElementById("userProfile");
const userAvatar = document.getElementById("userAvatar");
const userName = document.getElementById("userName");
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const statusMessage = document.getElementById("statusMessage");

let currentUser = null;
const tasksCollection = hasValidConfig ? collection(db, "tasks") : null;

document.addEventListener("DOMContentLoaded", () => {
  if (!hasValidConfig) {
    showStatus("Add your Firebase keys in firebase-config.local.json.", true);
    renderEmptyState("Firebase is not configured yet.");
    userName.textContent = "Google User";
    userAvatar.src = createAvatarDataUrl("User");
    setAuthButtons(false);
    setTaskFormState(false);
    updateTaskCount(0);
    return;
  }

  setTaskFormState(false);
  bindAuthState();
});

googleLoginButton.addEventListener("click", async () => {
  if (!hasValidConfig) {
    return;
  }

  setAuthButtons(true);

  try {
    await signInWithPopup(auth, googleProvider);
    showStatus("Signed in with Google.");
  } catch (error) {
    showStatus(`Google sign-in failed: ${error.message}`, true);
  } finally {
    setAuthButtons(false);
  }
});

logoutButton.addEventListener("click", async () => {
  setAuthButtons(true);

  try {
    await signOut(auth);
    showStatus("Logged out.");
  } catch (error) {
    showStatus(`Could not log out: ${error.message}`, true);
  } finally {
    setAuthButtons(false);
  }
});

taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentUser) {
    showStatus("Sign in with Google before adding tasks.", true);
    return;
  }

  const title = taskInput.value.trim();

  if (!title) {
    showStatus("Please enter a task before adding it.", true);
    taskInput.focus();
    return;
  }

  setFormDisabled(true);

  try {
    await addDoc(tasksCollection, {
      title,
      completed: false,
      createdAt: serverTimestamp(),
      userId: currentUser.uid,
      userName: currentUser.displayName || "Google User",
      userEmail: currentUser.email || "",
    });

    taskInput.value = "";
    showStatus("Task added.");
    await loadTasks();
    taskInput.focus();
  } catch (error) {
    showStatus(`Could not add task: ${error.message}`, true);
  } finally {
    setFormDisabled(false);
  }
});

taskList.addEventListener("click", async (event) => {
  const actionButton = event.target.closest("button[data-action]");

  if (!actionButton) {
    return;
  }

  const { action, id } = actionButton.dataset;

  if (!id) {
    return;
  }

  actionButton.disabled = true;

  try {
    const taskRef = doc(db, "tasks", id);

    if (action === "complete") {
      await updateDoc(taskRef, { completed: true });
      showStatus("Task marked as completed.");
    }

    if (action === "delete") {
      await deleteDoc(taskRef);
      showStatus("Task deleted.");
    }

    await loadTasks();
  } catch (error) {
    showStatus(`Action failed: ${error.message}`, true);
  } finally {
    actionButton.disabled = false;
  }
});

async function loadTasks() {
  if (!hasValidConfig || !currentUser) {
    return;
  }

  renderEmptyState("Loading tasks...");

  try {
    const snapshot = await getDocs(query(tasksCollection, where("userId", "==", currentUser.uid)));
    const tasks = snapshot.docs.map((taskDoc) => ({
      id: taskDoc.id,
      ...taskDoc.data(),
    }))
      .sort((firstTask, secondTask) => {
        const firstCreatedAt = firstTask.createdAt?.seconds || 0;
        const secondCreatedAt = secondTask.createdAt?.seconds || 0;
        return secondCreatedAt - firstCreatedAt;
      });

    renderTasks(tasks);
    updateTaskCount(tasks.length);
  } catch (error) {
    renderEmptyState("Unable to load tasks right now.");
    updateTaskCount(0);
    showStatus(`Could not load tasks: ${error.message}`, true);
  }
}

function bindAuthState() {
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    updateAuthUi(user);

    if (!user) {
      taskInput.value = "";
      setTaskFormState(false);
      renderEmptyState("Sign in with Google to view your tasks.");
      updateTaskCount(0);
      return;
    }

    setTaskFormState(true);
    await loadTasks();
  });
}

function renderTasks(tasks) {
  taskList.innerHTML = "";

  if (!tasks.length) {
    renderEmptyState("No tasks yet. Add your first task above.");
    return;
  }

  tasks.forEach((task) => {
    const taskItem = document.createElement("li");
    taskItem.className = `task-item${task.completed ? " completed" : ""}`;

    const taskCopy = document.createElement("div");
    taskCopy.className = "task-copy";

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;
    taskCopy.appendChild(title);

    if (task.completed) {
      const badge = document.createElement("span");
      badge.className = "task-badge";
      badge.textContent = "Completed";
      taskCopy.appendChild(badge);
    }

    const actionGroup = document.createElement("div");
    actionGroup.className = "task-actions";

    if (!task.completed) {
      const completeButton = document.createElement("button");
      completeButton.className = "task-action task-action--secondary";
      completeButton.dataset.action = "complete";
      completeButton.dataset.id = task.id;
      completeButton.type = "button";
      completeButton.textContent = "Complete";
      actionGroup.appendChild(completeButton);
    }

    const deleteButton = document.createElement("button");
    deleteButton.className = "task-action task-action--danger";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = task.id;
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    actionGroup.appendChild(deleteButton);

    taskItem.append(taskCopy, actionGroup);
    taskList.appendChild(taskItem);
  });
}

function renderEmptyState(message) {
  taskList.innerHTML = `<li class="task-list__state">${message}</li>`;
}

function updateTaskCount(total) {
  taskCount.textContent = `${total} task${total === 1 ? "" : "s"}`;
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.className = `status-message${isError ? " error" : " success"}`;

  window.clearTimeout(showStatus.timeoutId);
  showStatus.timeoutId = window.setTimeout(() => {
    statusMessage.textContent = "";
    statusMessage.className = "status-message";
  }, 2800);
}

function updateAuthUi(user) {
  if (!user) {
    userName.textContent = "Google User";
    userAvatar.src = createAvatarDataUrl("User");
    googleLoginButton.hidden = false;
    userProfile.hidden = true;
    logoutButton.hidden = true;
    return;
  }

  const displayName = user.displayName || "Google User";
  const avatarUrl = getUserAvatarUrl(user);
  userName.textContent = displayName;
  userAvatar.onerror = () => {
    userAvatar.onerror = null;
    userAvatar.src = createAvatarDataUrl(displayName);
  };
  userAvatar.src = avatarUrl || createAvatarDataUrl(displayName);
  googleLoginButton.hidden = true;
  userProfile.hidden = false;
  logoutButton.hidden = false;
}

function setAuthButtons(disabled) {
  googleLoginButton.disabled = disabled;
  logoutButton.disabled = disabled;
}

function setFormDisabled(disabled) {
  const canUseForm = Boolean(currentUser) && !disabled;
  taskInput.disabled = !canUseForm;
  taskForm.querySelector('button[type="submit"]').disabled = !canUseForm;
}

function setTaskFormState(enabled) {
  taskInput.disabled = !enabled;
  taskForm.querySelector('button[type="submit"]').disabled = !enabled;
}

function createAvatarDataUrl(name) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
      <rect width="80" height="80" rx="40" fill="#ead9c7"></rect>
      <text x="40" y="46" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" fill="#2f241c">${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function getUserAvatarUrl(user) {
  if (user.photoURL) {
    return user.photoURL;
  }

  const providerPhoto = user.providerData.find((provider) => provider?.photoURL)?.photoURL;
  return providerPhoto || "";
}
