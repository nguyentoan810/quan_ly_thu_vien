const STORAGE_KEY = "library_documents_v1";

const defaultDocuments = [
  {
    id: 1,
    title: "Giáo trình Lập trình Web cơ bản",
    subject: "Lập trình Web",
    author: "Khoa CNTT",
    link: "https://developer.mozilla.org/",
    note: "Ôn tập HTML5, CSS3, DOM và Fetch API",
    isRead: true
  },
  {
    id: 2,
    title: "Bài tập Thực hành SQL Server",
    subject: "Cơ sở dữ liệu",
    author: "Bộ môn Hệ thống thông tin",
    link: "",
    note: "Làm lại các câu truy vấn JOIN và phân mảnh dữ liệu",
    isRead: false
  }
];

let documents = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultDocuments;

const docForm = document.getElementById("docForm");
const docList = document.getElementById("docList");
const searchInput = document.getElementById("searchInput");
const filterSubject = document.getElementById("filterSubject");
const filterStatus = document.getElementById("filterStatus");

function saveDocuments() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
}

function updateStats() {
  const total = documents.length;
  const read = documents.filter((doc) => doc.isRead).length;
  const unread = total - read;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("readCount").textContent = read;
  document.getElementById("unreadCount").textContent = unread;
}

function renderDocuments() {
  const keyword = searchInput.value.trim().toLowerCase();
  const selectedSubject = filterSubject.value;
  const selectedStatus = filterStatus.value;

  const filtered = documents.filter((doc) => {
    const matchKeyword =
      doc.title.toLowerCase().includes(keyword) ||
      doc.author.toLowerCase().includes(keyword);

    const matchSubject =
      selectedSubject === "ALL" || doc.subject === selectedSubject;

    const matchStatus =
      selectedStatus === "ALL" ||
      (selectedStatus === "READ" && doc.isRead) ||
      (selectedStatus === "UNREAD" && !doc.isRead);

    return matchKeyword && matchSubject && matchStatus;
  });

  docList.innerHTML = "";

  if (filtered.length === 0) {
    docList.innerHTML = `<tr><td colspan="6" style="text-align:center;">Không tìm thấy tài liệu phù hợp.</td></tr>`;
    updateStats();
    return;
  }

  filtered.forEach((doc) => {
    const tr = document.createElement("tr");

    const titleHTML = doc.link
      ? `<a class="doc-link" href="${doc.link}" target="_blank" rel="noopener noreferrer">${doc.title}</a>`
      : doc.title;

    const statusHTML = doc.isRead
      ? `<span class="badge badge-read">Đã đọc</span>`
      : `<span class="badge badge-unread">Chưa đọc</span>`;

    tr.innerHTML = `
      <td>${titleHTML}</td>
      <td>${doc.subject}</td>
      <td>${doc.author}</td>
      <td>${doc.note || "-"}</td>
      <td>${statusHTML}</td>
      <td>
        <button class="btn-action btn-toggle" onclick="toggleStatus(${doc.id})">Đổi trạng thái</button>
        <button class="btn-action btn-delete" onclick="deleteDocument(${doc.id})">Xóa</button>
      </td>
    `;

    docList.appendChild(tr);
  });

  updateStats();
}

docForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const newDoc = {
    id: Date.now(),
    title: document.getElementById("title").value.trim(),
    subject: document.getElementById("subject").value,
    author: document.getElementById("author").value.trim(),
    link: document.getElementById("link").value.trim(),
    note: document.getElementById("note").value.trim(),
    isRead: false
  };

  documents.unshift(newDoc);
  saveDocuments();
  renderDocuments();
  docForm.reset();
});

function toggleStatus(id) {
  documents = documents.map((doc) =>
    doc.id === id ? { ...doc, isRead: !doc.isRead } : doc
  );
  saveDocuments();
  renderDocuments();
}

function deleteDocument(id) {
  if (!confirm("Bạn có chắc muốn xóa tài liệu này?")) return;
  documents = documents.filter((doc) => doc.id !== id);
  saveDocuments();
  renderDocuments();
}

searchInput.addEventListener("input", renderDocuments);
filterSubject.addEventListener("change", renderDocuments);
filterStatus.addEventListener("change", renderDocuments);

renderDocuments();