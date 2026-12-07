window.Game = window.Game || {};
Game.puzzles = Game.puzzles || {};

Game.puzzles.nestedRadical = {
  mount: function (container, ctx) {
    var steps = [
      { left: 3, k: 2, ans: 4 }, { left: 4, k: 3, ans: 5 },
      { left: 5, k: 4, ans: 6 }, { left: 6, k: 5, ans: 7 }
    ];
    var solved = [false, false, false, false], done = false;

    if (!document.getElementById("nr-style")) {
      var st = document.createElement("style"); st.id = "nr-style";
      st.textContent =
        ".nr{font-family:Georgia,serif;color:#f3e6c4;padding:12px;max-width:560px;margin:auto}" +
        ".nr h3{text-align:center;color:#e0b84c;margin:0 0 10px}" +
        ".nr-stairs{display:flex;flex-direction:column;gap:0}" +
        ".nr-step{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(#8b8678,#6c675b);" +
        "border:2px solid #3d3a32;border-top-color:#b3ad9c;border-radius:4px;box-shadow:0 4px 0 #2c2a24;" +
        "transition:all .35s;position:relative}" +
        ".nr-step:nth-child(1){margin-left:0}.nr-step:nth-child(2){margin-left:36px}" +
        ".nr-step:nth-child(3){margin-left:72px}.nr-step:nth-child(4){margin-left:108px}" +
        ".nr-num{width:26px;height:26px;border-radius:50%;background:#2c2a24;color:#e0b84c;display:flex;" +
        "align-items:center;justify-content:center;font-weight:bold;flex:none}" +
        ".nr-eq{font-size:18px;flex:1;white-space:nowrap}" +
        ".nr-in{width:52px;font:inherit;font-size:18px;text-align:center;border:2px solid #3d3a32;border-radius:4px;background:#f3e6c4;color:#2c2a24}" +
        ".nr-mark{width:22px;text-align:center;font-weight:bold}" +
        ".nr-step.ok{background:linear-gradient(#d9b84e,#a8842a);box-shadow:0 0 14px #e0b84c;color:#2c2a24}" +
        ".nr-step.ok .nr-mark{color:#1d6b2a}" +
        ".nr-step.bad{background:linear-gradient(#a86060,#7a3a3a)}.nr-step.bad .nr-mark{color:#ffd0d0}" +
        ".nr-bar{display:flex;gap:8px;margin-top:14px;justify-content:center}" +
        ".nr-bar button{font:inherit;padding:8px 16px;border-radius:4px;border:2px solid #e0b84c;background:#2c2a24;color:#f3e6c4;cursor:pointer}" +
        ".nr-bar button:hover{background:#4a4538}" +
        ".nr-fb{min-height:24px;margin-top:10px;text-align:center}" +
        ".nr-expl{margin-top:10px;padding:10px;background:rgba(243,230,196,.12);border:1px solid #e0b84c;border-radius:4px;font-size:15px;line-height:1.5}" +
        "@keyframes nrGlow{0%{transform:translateX(0)}50%{transform:translateX(8px);filter:brightness(1.4)}100%{transform:translateX(0)}}" +
        ".nr-step.win{animation:nrGlow .6s ease both}";
      document.head.appendChild(st);
    }

    container.innerHTML = "";
    var root = document.createElement("div"); root.className = "nr";
    root.innerHTML = "<h3>The Staircase of Radicals</h3>";
    var stairs = document.createElement("div"); stairs.className = "nr-stairs";
    var rows = [], inputs = [], marks = [];

    steps.forEach(function (s, i) {
      var row = document.createElement("div"); row.className = "nr-step";
      var n = document.createElement("div"); n.className = "nr-num"; n.textContent = i + 1;
      var eq = document.createElement("div"); eq.className = "nr-eq";
      eq.appendChild(document.createTextNode(s.left + " = \u221A(1 + " + s.k + " \u00D7 "));
      var inp = document.createElement("input");
      inp.type = "number"; inp.className = "nr-in"; inp.setAttribute("aria-label", "Missing value, step " + (i + 1));
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
      eq.appendChild(inp); eq.appendChild(document.createTextNode(")"));
      var mk = document.createElement("div"); mk.className = "nr-mark";
      row.appendChild(n); row.appendChild(eq); row.appendChild(mk);
      stairs.appendChild(row); rows.push(row); inputs.push(inp); marks.push(mk);
    });
    root.appendChild(stairs);

    var fb = document.createElement("div"); fb.className = "nr-fb"; root.appendChild(fb);
    var bar = document.createElement("div"); bar.className = "nr-bar";
    function btn(label, fn) { var b = document.createElement("button"); b.textContent = label; b.onclick = fn; bar.appendChild(b); return b; }
    var checkBtn = btn("Check", check);
    btn("Hint", function () { ctx.hint(); });
    btn("Close", function () { ctx.close(); });
    root.appendChild(bar);
    container.appendChild(root);

    function lock(i) { inputs[i].disabled = true; rows[i].className = "nr-step ok"; marks[i].textContent = "\u2713"; }

    function check() {
      if (done) return;
      var empty = 0, wrong = 0;
      steps.forEach(function (s, i) {
        if (solved[i]) return;
        var v = inputs[i].value.trim();
        if (v === "") { empty++; rows[i].className = "nr-step"; marks[i].textContent = ""; return; }
        if (Number(v) === s.ans) { solved[i] = true; lock(i); }
        else { wrong++; rows[i].className = "nr-step bad"; marks[i].textContent = "\u2717"; }
      });
      var count = solved.filter(Boolean).length;
      if (count === 4) return finish();
      if (empty) fb.textContent = "Please fill in every empty step before checking.";
      else if (wrong) fb.textContent = "Some steps are not right yet. Try again!";
      if (empty && wrong) fb.textContent = "Fill the empty steps, and fix the red ones.";
      if (!empty && !wrong) fb.textContent = "";
      if (count > 0 && count < 4 && !empty && !wrong) fb.textContent = count + " of 4 steps solved.";
    }

    function finish() {
      if (done) return;
      done = true; checkBtn.disabled = true;
      rows.forEach(function (r, i) { setTimeout(function () { r.classList.add("win"); }, i * 180); });
      fb.textContent = "The staircase glows. Every step is correct!";
      var ex = document.createElement("div"); ex.className = "nr-expl";
      ex.innerHTML =
        "<b>The pattern:</b> n\u00B2 = 1 + (n \u2212 1)(n + 1).<br>" +
        "\u221A(1 + 2\u00D74) = 3, \u221A(1 + 3\u00D75) = 4, \u221A(1 + 4\u00D76) = 5, \u221A(1 + 5\u00D77) = 6.<br>" +
        "Each answer feeds the next step. Written 3 = \u221A(1 + 2\u00D74) and 4 = \u221A(1 + 3\u00D75), and so on, the pattern keeps going forever:<br>" +
        "<b>3 = \u221A(1 + 2\u221A(1 + 3\u221A(1 + 4\u221A(1 + \u2026))))</b><br>" +
        "So the infinite nested radical settles to 3. (Your four steps are the finite pieces that show why.)";
      root.appendChild(ex);
      setTimeout(function () {
        ctx.solve();
        ctx.reveal("Staircase code: 3");
      }, 900);
    }
  }
};
