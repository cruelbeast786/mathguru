
import { escapeHTML } from "./utils.js";

// Convert a complete LaTeX lesson into MathQuest HTML
export function renderLatexDocument(source) {
  if (!source || typeof source !== "string") {
    return "<p>No lesson content available.</p>";
  }

  const document = {
    title: "",
    author: "",
    date: "",
    content: source
  };

  // Extract document metadata
  const title = document.content.match(/\\title\{([\s\S]*?)\}/);
  const author = document.content.match(/\\author\{([\s\S]*?)\}/);
  const date = document.content.match(/\\date\{([\s\S]*?)\}/);

  if (title) document.title = title[1];
  if (author) document.author = author[1];
  if (date) document.date = date[1];

  return `
    <article class="latex-document">

      <header class="latex-document-header">
        <h1>${escapeHTML(document.title)}</h1>
        <p>${escapeHTML(document.author)}</p>
        <p>${escapeHTML(document.date)}</p>
      </header>

      <div class="latex-document-content">
        ${document.content}
      </div>

    </article>
  `;
}
