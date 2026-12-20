
import { escapeHTML } from "./utils.js";


function convertLatexSections(text) {
  text = text.replace(
    /\\section\*?\{([^{}]*)\}/g,
    '<h2>$1</h2>'
  );

  text = text.replace(
    /\\subsection\*?\{([^{}]*)\}/g,
    '<h3>$1</h3>'
  );

  text = text.replace(
    /\\subsubsection\*?\{([^{}]*)\}/g,
    '<h4>$1</h4>'
  );

  return text;
}

function convertLatexLists(text) {
  // Convert itemize lists
  text = text.replace(
    /\\begin\{itemize\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{itemize\}/g,
    (_, content) => {
      const items = content
        .split(/\\item\b/)
        .slice(1)
        .map(item => `<li>${item.trim()}</li>`)
        .join("");

      return `<ul>${items}</ul>`;
    }
  );

  // Convert enumerate lists
  text = text.replace(
    /\\begin\{enumerate\}(?:\[[^\]]*\])?([\s\S]*?)\\end\{enumerate\}/g,
    (_, content) => {
      const items = content
        .split(/\\item\b/)
        .slice(1)
        .map(item => `<li>${item.trim()}</li>`)
        .join("");

      return `<ol>${items}</ol>`;
    }
  );

  return text;
}




function convertLatexCenter(text) {

  text = text.replace(
    /\\begin\{center\}([\s\S]*?)\\end\{center\}/g,
    '<div class="latex-center">$1</div>'
  );

  return text;
}




function convertLatexTables(text) {

  return text.replace(
    /\\begin\{tabular\}\{([^}]*)\}([\s\S]*?)\\end\{tabular\}/g,
    (_, columnFormat, content) => {

      // 1. Column alignment
      const alignments = [...columnFormat.matchAll(/[lcr]/g)]
        .map(match => {
          if (match[0] === "l") return "left";
          if (match[0] === "r") return "right";
          return "center";
        });

      // 2. Vertical borders
      const verticalBorders = [];
      let columnCount = 0;

      for (const char of columnFormat) {
        if (char === "|") {
          verticalBorders[columnCount] = true;
        } else if (/[lcr]/.test(char)) {
          columnCount++;
        }
      }

      // 3. Normalize content
      let source = content.replace(/\r\n/g, "\n").trim();

      // 4. Protect row separators and horizontal borders
      source = source.replace(
        /\\\\(?:\s*\[[^\]]*\])?/g,
        "\nROW\n"
      );

      source = source.replace(/\\hline/g, "\nBORDER\n");

      // 5. Build rows
      const tokens = source.split("\n");

      const rows = [];
      let currentRow = [];
      let borderPending = false;

      tokens.forEach(token => {

        const part = token.trim();
        if (!part) return;

        if (part === "BORDER") {

          if (currentRow.length) {
            rows.push({
              content: currentRow.join(" "),
              borderBefore: borderPending,
              borderAfter: true
            });

            currentRow = [];
            borderPending = false;

          } else if (rows.length) {

            rows[rows.length - 1].borderAfter = true;

          } else {

            borderPending = true;

          }

          return;
        }

        if (part === "ROW") {

          if (currentRow.length) {
            rows.push({
              content: currentRow.join(" "),
              borderBefore: borderPending,
              borderAfter: false
            });

            currentRow = [];
            borderPending = false;
          }

          return;
        }

        currentRow.push(part);

      });

      // 6. Add final row
      if (currentRow.length) {
        rows.push({
          content: currentRow.join(" "),
          borderBefore: borderPending,
          borderAfter: false
        });
      }

      // 7. Generate table HTML
      const tableRows = rows.map(row => {

        const cells = row.content
          .split(/\s*&(?:amp;)?\s*/)
          .map(cell => cell.trim());

        const tableCells = cells.map((cell, index) => {

          const alignment = alignments[index] || "left";

          const leftBorder = verticalBorders[index]
            ? "1px solid #9ca3af"
            : "none";

          const rightBorder = verticalBorders[index + 1]
            ? "1px solid #9ca3af"
            : "none";

          return `
            <td style="
              text-align: ${alignment};
              border-left: ${leftBorder};
              border-right: ${rightBorder};
              border-top: ${row.borderBefore
                ? "1px solid #9ca3af"
                : "none"};
              border-bottom: ${row.borderAfter
                ? "1px solid #9ca3af"
                : "none"};
            ">
              ${cell}
            </td>
          `;

        }).join("");

        return `<tr>${tableCells}</tr>`;

      }).join("");

      // 8. Return final table
      return `
        <div class="latex-table-wrapper">
          <table class="latex-table">
            <tbody>
              ${tableRows}
            </tbody>
          </table>
        </div>
      `;

    }
  );

}

function convertLatexGraphs(text) {

  return text.replace(
    /\\begin\{graph\}([\s\S]*?)\\end\{graph\}/g,
    (_, content) => {

      const graphId = "mathquest-graph-" +
        Math.random().toString(36).slice(2, 11);

      return `
        <div class="mathquest-graph jxgbox"
             id="${graphId}"
             data-graph="${escapeHTML(content.trim())}">
        </div>
      `;
    }
  );

}


function convertLatexFormatting(text) {
  // Bold text
  text = text.replace(
    /\\textbf\{([^{}]*)\}/g,
    "<strong>$1</strong>"
  );

  // Italic text
  text = text.replace(
    /\\textit\{([^{}]*)\}/g,
    "<em>$1</em>"
  );

  // Underlined text
  text = text.replace(
    /\\underline\{([^{}]*)\}/g,
    "<u>$1</u>"
  );

  // Text inside LaTeX text command
  text = text.replace(
    /\\text\{([^{}]*)\}/g,
    "$1"
  );

  return text;
}


function convertLatexBoxes(text) {
// Standard Definition environment
text = text.replace(
  /\\begin\{definition\}([\s\S]*?)\\end\{definition\}/g,
  function(match, content) {
    return `
      <div class="definition-box">
        <h4>Definition</h4>
        ${content}
      </div>
    `;
  }
);

// Standard Example environment
text = text.replace(
  /\\begin\{example\}([\s\S]*?)\\end\{example\}/g,
  function(match, content) {
    return `
      <div class="example-box">
        <h4>Example</h4>
        ${content}
      </div>
    `;
  }
);
  // Definition boxes
  text = text.replace(
    /\\begin\{defnbox\}(?:\[([^\]]*)\])?([\s\S]*?)\\end\{defnbox\}/g,
    function(match, title, content) {
      return `
        <div class="definition-box">
          ${title ? `<h4>${title}</h4>` : ""}
          ${content}
        </div>
      `;
    }
  );

  // Example boxes
  text = text.replace(
    /\\begin\{examplebox\}(?:\[([^\]]*)\])?([\s\S]*?)\\end\{examplebox\}/g,
    function(match, title, content) {
      return `
        <div class="example-box">
          <h4>${title || "Example"}</h4>
          ${content}
        </div>
      `;
    }
  );

  return text;
}
function convertLatexAbstract(text) {
  return text.replace(
    /\\begin\{abstract\}([\s\S]*?)\\end\{abstract\}/g,
    (_, content) => `
      <div class="latex-abstract">
        <h3>Abstract</h3>
        <p>${content.trim()}</p>
      </div>
    `
  );
}
function removeLatexPreamble(text) {
  // Remove document class
  text = text.replace(
    /\\documentclass(?:\[[^\]]*\])?\{[^}]*\}/g,
    ""
  );

  // Remove package imports
  text = text.replace(
    /\\usepackage(?:\[[^\]]*\])?\{[^}]*\}/g,
    ""
  );

  // Remove document boundaries
  text = text.replace(
    /\\begin\{document\}|\\end\{document\}/g,
    ""
  );

  return text;
}

function convertLatexParagraphs(text) {
  // Protect display mathematics
  // Protect all mathematical expressions
const mathBlocks = [];

text = text.replace(
  /\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\$[^$\n]+\$|\\\([\s\S]*?\\\)/g,
  match => {
    const index = mathBlocks.length;
    mathBlocks.push(match);
    return `MATHBLOCK${index}END`;
  }
);

  // Normalize line endings
  text = text.replace(/\r\n/g, "\n");

  // Split into paragraphs
  const blocks = text
    .split(/\n\s*\n/)
    .map(block => block.trim())
    .filter(Boolean);

  text = blocks.map(block => {
    if (/^<(h[1-6]|ul|ol|div|table|hr|section|article)\b/i.test(block)) {
      return block;
    }

    return `<p>${block.replace(/\n/g, " ")}</p>`;
  }).join("\n");

  // Restore mathematical environments
  text = text.replace(
    /MATHBLOCK(\d+)END/g,
    (_, index) => mathBlocks[Number(index)]
  );

  return text;
}
function convertLatexPageBreaks(text) {
  // Convert page break commands
  text = text.replace(
    /\\(newpage|clearpage|pagebreak)\b/g,
    '<div class="latex-page-break"></div>'
  );

  // Convert horizontal rules
  text = text.replace(
    /\\hrule\b/g,
    '<hr class="latex-horizontal-rule">'
  );

  return text;
}
function prepareLatexSource(source) {
  let text = source;

  // Escape HTML before converting supported LaTeX commands
  text = escapeHTML(text);

  // Remove document setup commands
  text = removeLatexPreamble(text);

  // Remove common formatting and metadata declarations
  text = text.replace(
    /\\(newcommand|renewcommand|definecolor|titleformat|setlength|tcbuselibrary)\b[\s\S]*?(?=\n|$)/g,
    ""
  );

  return text;
}
// Convert a complete LaTeX lesson into MathQuest HTML
// Convert a complete LaTeX lesson into MathQuest HTML
export function renderLatexDocument(source) {
  if (!source || typeof source !== "string") {
    return "<p>No lesson content available.</p>";
  }

  const document = {
    title: "",
    author: "",
    date: "",
    content: ""
  };

  // Prepare source
  const preparedSource = prepareLatexSource(source);

  // Extract metadata
  const title = preparedSource.match(/\\title\{([\s\S]*?)\}/);
  const author = preparedSource.match(/\\author\{([\s\S]*?)\}/);
  const date = preparedSource.match(/\\date\{([\s\S]*?)\}/);

  if (title) document.title = title[1];
  if (author) document.author = author[1];
  if (date) document.date = date[1];

  // Prepare lesson content
  document.content = preparedSource;

  // Remove metadata commands from lesson body
  document.content = document.content.replace(
    /\\(title|author|date)\{[\s\S]*?\}/g,
    ""
  );

  // Convert supported LaTeX elements
  document.content = convertLatexAbstract(document.content);
  document.content = convertLatexBoxes(document.content);
  document.content = convertLatexLists(document.content);
  document.content = convertLatexTables(document.content);
  document.content = convertLatexGraphs(document.content);
  document.content = convertLatexCenter(document.content);
  document.content = convertLatexSections(document.content);
  document.content = convertLatexFormatting(document.content);
  document.content = convertLatexPageBreaks(document.content);
  document.content = convertLatexParagraphs(document.content);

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




export async function renderMathQuestGraphs(container) {

  const graphs = container.querySelectorAll(".mathquest-graph");

  const graphColors = [
    "#7C3AED",
    "#0D9488",
    "#E59B25",
    "#2563EB",
    "#DB2777"
  ];

  for (const graph of graphs) {

    if (!window.JXG || !window.math) {
      graph.textContent = "Graph libraries are not loaded.";
      continue;
    }

    if (graph.dataset.boardId) {
      JXG.JSXGraph.freeBoard(graph.dataset.boardId);
      delete graph.dataset.boardId;
    }

    const source = graph.dataset.graph || "";

   const lines = source
  .replace(/&gt;/g, ">")
  .replace(/&lt;/g, "<")
  .replace(/&amp;/g, "&")
  .split(/\r?\n/)
  .map(line => line.trim())
  .filter(Boolean);

// Detect circle equations
const circleExpressions = lines.filter(line =>
  /^\(?\s*x\s*([+-]\s*\d+)?\s*\)?\s*\^?\s*2\s*\+\s*\(?\s*y\s*([+-]\s*\d+)?\s*\)?\s*\^?\s*2\s*=\s*.+$/i.test(line)
);

// Detect function equations and inequalities
const expressions = [];
    lines.forEach(line => {

      const match = line.match(
        /^y\s*(<=|>=|<|>|=)\s*(.+)$/i
      );

      if (match) {
        expressions.push({
          operator: match[1],
          expression: match[2].trim()
        });
      }

    });

    if (!expressions.length && !circleExpressions.length) {
      graph.textContent = "No supported graph expressions found.";
      continue;
    }

    const board = JXG.JSXGraph.initBoard(graph.id, {
      boundingbox: [-10, 10, 10, -10],
      axis: true,
      grid: true,
      showCopyright: false,
      showNavigation: false,
      keepAspectRatio: true,
      pan: { enabled: false },
      zoom: { enabled: false }
    });

    graph.dataset.boardId = graph.id;

    // Draw circles
    circleExpressions.forEach((equation, index) => {

      try {

        const match = equation.match(
          /^\s*\(?\s*x\s*([+-]\s*\d+)?\s*\)?\s*\^?\s*2\s*\+\s*\(?\s*y\s*([+-]\s*\d+)?\s*\)?\s*\^?\s*2\s*=\s*(.+)$/i
        );

        if (!match) return;

        const h = -(match[1]
          ? Number(match[1].replace(/\s/g, ""))
          : 0);

        const k = -(match[2]
          ? Number(match[2].replace(/\s/g, ""))
          : 0);

        const radiusSquared = window.math.evaluate(match[3]);

        if (!Number.isFinite(radiusSquared) || radiusSquared <= 0) {
          return;
        }

        const radius = Math.sqrt(radiusSquared);
        const color = graphColors[index % graphColors.length];

        board.create("circle", [
          [h, k],
          radius
        ], {
          strokeColor: color,
          strokeWidth: 2,
          fillOpacity: 0,
          highlight: false
        });

        board.create("point", [h, k], {
          name: `(${h}, ${k})`,
          size: 3,
          fixed: true,
          strokeColor: color,
          fillColor: color
        });

      } catch (error) {
        console.error("Circle error:", error);
      }

    });

    // Draw functions and inequalities
    expressions.forEach((item, index) => {

      try {

        const expression = item.expression;
        const operator = item.operator;

        const color = graphColors[
          (circleExpressions.length + index) % graphColors.length
        ];

        const curve = function(x) {
          return window.math.evaluate(expression, { x });
        };

        const graphCurve = board.create("functiongraph", [curve], {
  strokeColor: color,
  strokeWidth: 2,
  dash: (operator === "<" || operator === ">") ? 2 : 0,
  highlight: false
});

        if (operator !== "=") {

          board.create("inequality", [graphCurve], {
            fillColor: color,
            fillOpacity: 0.22,
            inverse: operator === "<" || operator === "<=",
            highlight: false
          });

          // Redraw boundary over shaded region
          graphCurve.setAttribute({
            strokeColor: color,
            strokeWidth: 2
          });

        }

      } catch (error) {
        console.error("Graph error:", error);
      }

    });

  }

}





