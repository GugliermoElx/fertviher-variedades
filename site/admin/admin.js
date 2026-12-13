(function () {
  var TOKEN_KEY = "fertviher-admin-token";
  var STATUSES = ["nuevo", "contactado", "negociando", "licenciado", "descartado"];
  var STATUS_LABEL = {
    nuevo: "Nuevo",
    contactado: "Contactado",
    negociando: "Negociando",
    licenciado: "Licenciado",
    descartado: "Descartado"
  };
  var PARTY_LABEL = {
    productor: "Productor",
    vivero: "Vivero",
    comercializadora: "Comercializadora",
    otro: "Otro"
  };

  var gate = document.getElementById("admin-gate");
  var tools = document.getElementById("admin-tools");
  var statusEl = document.getElementById("admin-status");
  var tableEl = document.getElementById("admin-table");
  var logoutBtn = document.getElementById("admin-logout");
  var filterEl = document.getElementById("admin-filter");

  function token() {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function authHeaders() {
    return { Authorization: "Bearer " + token(), Accept: "application/json" };
  }

  function formatWhen(value) {
    if (!value) return "";
    var date = new Date(value.replace(" ", "T") + "Z");
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("es-ES", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Europe/Madrid"
    }).format(date);
  }

  function cell(text) {
    var td = document.createElement("td");
    td.textContent = text == null ? "" : String(text);
    return td;
  }

  function render(leads) {
    tableEl.textContent = "";
    if (!leads.length) {
      var empty = document.createElement("p");
      empty.className = "admin-empty";
      empty.textContent = "No hay consultas con este filtro.";
      tableEl.appendChild(empty);
      return;
    }
    var wrap = document.createElement("div");
    wrap.className = "admin-table-wrap";
    var table = document.createElement("table");
    table.className = "admin-table";
    var head = document.createElement("tr");
    ["Fecha", "Nombre", "Empresa", "Correo", "Teléfono", "País", "ha", "Tipo", "Variedad", "Idioma", "Estado", "Mensaje"].forEach(function (label) {
      var th = document.createElement("th");
      th.textContent = label;
      th.scope = "col";
      head.appendChild(th);
    });
    var thead = document.createElement("thead");
    thead.appendChild(head);
    var tbody = document.createElement("tbody");
    leads.forEach(function (lead) {
      var tr = document.createElement("tr");
      tr.appendChild(cell(formatWhen(lead.created_at)));
      tr.appendChild(cell(lead.name));
      tr.appendChild(cell(lead.company));
      var email = document.createElement("td");
      var link = document.createElement("a");
      link.href = "mailto:" + lead.email;
      link.textContent = lead.email;
      email.appendChild(link);
      tr.appendChild(email);
      tr.appendChild(cell(lead.phone || ""));
      tr.appendChild(cell(lead.country));
      tr.appendChild(cell(lead.hectares));
      tr.appendChild(cell(PARTY_LABEL[lead.party_type] || lead.party_type));
      tr.appendChild(cell(lead.variety));
      tr.appendChild(cell(lead.language));
      var statusCell = document.createElement("td");
      var select = document.createElement("select");
      select.setAttribute("aria-label", "Estado de " + lead.name);
      STATUSES.forEach(function (value) {
        var option = document.createElement("option");
        option.value = value;
        option.textContent = STATUS_LABEL[value];
        if (value === lead.status) option.selected = true;
        select.appendChild(option);
      });
      select.addEventListener("change", function () {
        saveStatus(lead.id, select.value, select);
      });
      statusCell.appendChild(select);
      tr.appendChild(statusCell);
      var message = cell(lead.message || "");
      message.className = "admin-msg";
      tr.appendChild(message);
      tbody.appendChild(tr);
    });
    table.appendChild(thead);
    table.appendChild(tbody);
    wrap.appendChild(table);
    tableEl.appendChild(wrap);
  }

  function saveStatus(id, status, select) {
    select.disabled = true;
    fetch("/api/leads/" + id, {
      method: "PATCH",
      headers: {
        Authorization: "Bearer " + token(),
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: status })
    }).then(function (res) {
      if (res.status === 401) return loggedOut();
      if (!res.ok) throw new Error("status");
      setStatus("Estado actualizado.");
    }).catch(function () {
      setStatus("No se ha podido guardar el estado.");
    }).then(function () {
      select.disabled = false;
    });
  }

  function loggedOut() {
    sessionStorage.removeItem(TOKEN_KEY);
    gate.hidden = false;
    tools.hidden = true;
    logoutBtn.hidden = true;
    tableEl.textContent = "";
    setStatus("La clave no es válida.");
  }

  function load() {
    var query = filterEl.value ? "?status=" + encodeURIComponent(filterEl.value) : "";
    setStatus("Cargando…");
    fetch("/api/leads" + query, { headers: authHeaders() }).then(function (res) {
      if (res.status === 401 || res.status === 503) {
        loggedOut();
        if (res.status === 503) setStatus("Falta configurar ADMIN_TOKEN en el Worker.");
        return null;
      }
      if (!res.ok) throw new Error("load");
      return res.json();
    }).then(function (data) {
      if (!data) return;
      gate.hidden = true;
      tools.hidden = false;
      logoutBtn.hidden = false;
      render(data.leads || []);
      setStatus((data.leads || []).length + " consultas.");
    }).catch(function () {
      setStatus("No se ha podido cargar el listado.");
    });
  }

  gate.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var value = document.getElementById("admin-token").value.trim();
    if (!value) {
      setStatus("Escribe la clave de acceso.");
      return;
    }
    sessionStorage.setItem(TOKEN_KEY, value);
    document.getElementById("admin-token").value = "";
    load();
  });

  logoutBtn.addEventListener("click", function () {
    sessionStorage.removeItem(TOKEN_KEY);
    gate.hidden = false;
    tools.hidden = true;
    logoutBtn.hidden = true;
    tableEl.textContent = "";
    setStatus("");
  });

  document.getElementById("admin-refresh").addEventListener("click", load);
  filterEl.addEventListener("change", load);
  document.getElementById("admin-csv").addEventListener("click", function () {
    fetch("/api/leads.csv", { headers: authHeaders() }).then(function (res) {
      if (res.status === 401) return loggedOut();
      if (!res.ok) throw new Error("csv");
      return res.blob();
    }).then(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "leads.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }).catch(function () {
      setStatus("No se ha podido descargar el CSV.");
    });
  });

  if (token()) load();
})();
