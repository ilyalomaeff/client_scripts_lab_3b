"use strict";

const USERS_URL = "https://jsonplaceholder.typicode.com/users";
const POSTS_URL = "https://jsonplaceholder.typicode.com/posts";
const loadButton = document.querySelector("#loadUsers");
const search = document.querySelector("#nameSearch");
const userList = document.querySelector("#userList");
const postList = document.querySelector("#postList");
const usersMessage = document.querySelector("#usersMessage");
const postsMessage = document.querySelector("#postsMessage");
const retryButton = document.querySelector("#retryPosts");
let users = [];
let selectedUser = null;
let busy = false;

function showMessage(element, text, error = false) {
  element.textContent = text;
  element.dataset.error = String(error);
}

function setBusy(value) {
  busy = value;
  loadButton.disabled = value;
  retryButton.disabled = value;
  userList.querySelectorAll("button").forEach((button) => { button.disabled = value; });
}

async function getArray(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Некорректный ответ сервера");
  return data;
}

function paragraph(text) {
  const element = document.createElement("p");
  element.textContent = text;
  return element;
}

function userCard(user) {
  const card = document.createElement("article");
  card.className = selectedUser?.id === user.id ? "card selected" : "card";
  const heading = document.createElement("h3");
  heading.textContent = user.name;
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Показать публикации";
  button.disabled = busy;
  button.addEventListener("click", () => loadPosts(user));
  card.append(heading, paragraph(`Email: ${user.email}`), paragraph(`Город: ${user.address.city}`), button);
  return card;
}

function renderUsers() {
  const query = search.value.trim().toLowerCase();
  const filtered = users.filter((user) => user.name.toLowerCase().includes(query));
  userList.replaceChildren(...filtered.map(userCard));
  showMessage(usersMessage, filtered.length ? `Показано: ${filtered.length} из ${users.length}.` : "Пользователи не найдены");
}

async function loadUsers() {
  if (busy) return;
  setBusy(true);
  search.disabled = true;
  search.value = "";
  users = [];
  selectedUser = null;
  userList.replaceChildren();
  postList.replaceChildren();
  retryButton.hidden = true;
  showMessage(postsMessage, "Пользователь не выбран.");
  showMessage(usersMessage, "Загрузка...");
  try {
    users = await getArray(USERS_URL);
    search.disabled = false;
    renderUsers();
  } catch (error) {
    showMessage(usersMessage, `Не удалось загрузить пользователей: ${error.message}. Нажмите «Загрузить пользователей», чтобы повторить.`, true);
  } finally {
    setBusy(false);
  }
}

async function loadPosts(user) {
  if (busy) return;
  selectedUser = user;
  setBusy(true);
  renderUsers();
  retryButton.hidden = true;
  postList.replaceChildren();
  showMessage(postsMessage, "Загрузка...");
  try {
    const posts = await getArray(`${POSTS_URL}?userId=${encodeURIComponent(user.id)}`);
    for (const post of posts.slice(0, 3)) {
      const card = document.createElement("article");
      card.className = "card";
      const title = document.createElement("h3");
      title.textContent = post.title;
      card.append(title, paragraph(post.body));
      postList.append(card);
    }
    showMessage(postsMessage, `${user.name}: ${posts.length ? `показано публикаций — ${Math.min(3, posts.length)}.` : "публикаций нет."}`);
  } catch (error) {
    showMessage(postsMessage, `Не удалось загрузить публикации: ${error.message}.`, true);
    retryButton.hidden = false;
  } finally {
    setBusy(false);
  }
}

loadButton.addEventListener("click", loadUsers);
search.addEventListener("input", renderUsers);
retryButton.addEventListener("click", () => {
  if (selectedUser) loadPosts(selectedUser);
});
