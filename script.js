// --- CONSTANTS & SEED DATA ---
const KEYS = {
  BOOKS: 'bibliotheca_books',
  CATEGORIES: 'bibliotheca_categories',
  LOCATIONS: 'bibliotheca_locations',
  AUTH: 'bibliotheca_auth'
};

const SEED_CATEGORIES = [
  { id: 'c1', name: 'Ficção Científica', description: 'Futuro, espaço e tecnologia.' },
  { id: 'c2', name: 'Filosofia', description: 'Questões fundamentais da existência.' },
  { id: 'c3', name: 'História', description: 'Registros do passado.' }
];

const SEED_LOCATIONS = [
  { id: 'l1', name: 'Sala Principal', type: 'Room' },
  { id: 'l2', name: 'Estante A1', type: 'Shelf' },
  { id: 'l3', name: 'Corredor Norte', type: 'Aisle' }
];

const SEED_BOOKS = [
  { id: 'b1', title: 'Duna', author: 'Frank Herbert', year: 1965, categoryId: 'c1', locationId: 'l2', addedAt: new Date().toISOString() },
  { id: 'b2', title: 'A República', author: 'Platão', year: -375, categoryId: 'c2', locationId: 'l1', addedAt: new Date().toISOString() }
];

const LOCATION_TYPES = [
  { value: 'Shelf', label: 'Estante' },
  { value: 'Room', label: 'Sala' },
  { value: 'Aisle', label: 'Corredor' },
  { value: 'Other', label: 'Outro' }
];

// --- APP STATE ---
const App = {
  state: {
    isAuthenticated: false,
    currentView: 'dashboard',
    books: [],
    categories: [],
    locations: [],
    editingId: null, // For forms
    formData: {}     // For forms
  },

  // --- INITIALIZATION ---
  init() {
    this.loadData();
    this.render();
  },

  loadData() {
    // Auth
    this.state.isAuthenticated = localStorage.getItem(KEYS.AUTH) === 'true';

    // Books
    try {
      const b = localStorage.getItem(KEYS.BOOKS);
      this.state.books = b ? JSON.parse(b) : SEED_BOOKS;
    } catch { this.state.books = SEED_BOOKS; }

    // Categories
    try {
      const c = localStorage.getItem(KEYS.CATEGORIES);
      this.state.categories = c ? JSON.parse(c) : SEED_CATEGORIES;
    } catch { this.state.categories = SEED_CATEGORIES; }

    // Locations
    try {
      const l = localStorage.getItem(KEYS.LOCATIONS);
      this.state.locations = l ? JSON.parse(l) : SEED_LOCATIONS;
    } catch { this.state.locations = SEED_LOCATIONS; }
  },

  saveData() {
    localStorage.setItem(KEYS.BOOKS, JSON.stringify(this.state.books));
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(this.state.categories));
    localStorage.setItem(KEYS.LOCATIONS, JSON.stringify(this.state.locations));
  },

  // --- ACTIONS ---
  login(email, password) {
    if (email && password) {
      this.state.isAuthenticated = true;
      localStorage.setItem(KEYS.AUTH, 'true');
      this.render();
    } else {
      alert("Por favor, preencha todos os campos.");
    }
  },

  logout() {
    this.state.isAuthenticated = false;
    this.state.currentView = 'dashboard';
    localStorage.removeItem(KEYS.AUTH);
    this.render();
  },

  navigate(view) {
    this.state.currentView = view;
    this.state.editingId = null;
    this.state.formData = {};
    this.render();
  },

  // Generic CRUD
  addItem(collection, item) {
    this.state[collection] = [item, ...this.state[collection]];
    this.saveData();
    this.state.editingId = null;
    this.state.formData = {};
    this.render();
  },

  updateItem(collection, item) {
    this.state[collection] = this.state[collection].map(i => i.id === item.id ? item : i);
    this.saveData();
    this.state.editingId = null;
    this.state.formData = {};
    this.render();
  },

  deleteItem(collection, id) {
    // Validations
    if (collection === 'categories' && this.state.books.some(b => b.categoryId === id)) {
      alert("Não é possível excluir categoria em uso.");
      return;
    }
    if (collection === 'locations' && this.state.books.some(b => b.locationId === id)) {
      alert("Não é possível excluir local em uso.");
      return;
    }

    this.state[collection] = this.state[collection].filter(i => i.id !== id);
    this.saveData();
    this.render();
  },

  startEdit(item) {
    this.state.editingId = item.id;
    this.state.formData = { ...item };
    this.render();
  },

  cancelEdit() {
    this.state.editingId = null;
    this.state.formData = {};
    this.render();
  },

  updateFormData(field, value) {
    this.state.formData[field] = value;
    // Simple re-render to update inputs, optimize in real app
    // For this simple app, we can just update the DOM element or re-render
    // Re-rendering entire app is easiest for keeping state sync in vanilla without a framework
    // But to prevent focus loss, we should ideally bind data differently.
    // Hack: We won't re-render on every keystroke, we'll let the DOM handle state and read it on submit
    // OR: We pass the value to the render function.
    this.state.formData[field] = value;
  },

  // --- RENDERING ---
  render() {
    const app = document.getElementById('app');
    
    if (!this.state.isAuthenticated) {
      app.innerHTML = this.renderLogin();
    } else {
      app.innerHTML = `
        ${this.renderHeader()}
        <main class="flex-1 max-w-7xl mx-auto w-full p-6 lg:p-8">
           ${this.renderViewTitle()}
           <div class="animate-fade-in space-y-8">
             ${this.renderCurrentView()}
           </div>
        </main>
        ${this.renderFooter()}
      `;
    }
    
    // Initialize icons
    lucide.createIcons();
    
    // Attach Event Listeners
    this.attachEvents();
  },

  renderLogin() {
    return `
      <main class="min-h-screen flex flex-col md:flex-row bg-[#f5f5f4] w-full">
        <aside class="md:w-1/2 bg-emerald-900 text-white flex flex-col justify-between p-12 relative overflow-hidden">
          <div class="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1507842217121-9e93c8aaf27c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')] bg-cover bg-center mix-blend-overlay"></div>
          <header class="relative z-10">
            <div class="flex items-center gap-3 mb-8">
              <div class="bg-white/10 p-2 rounded-sm backdrop-blur-sm">
                 <i data-lucide="library-big" class="w-8 h-8 text-white"></i>
              </div>
              <h1 class="text-xl font-serif tracking-widest uppercase">Bibliotheca</h1>
            </div>
          </header>
          <div class="relative z-10 max-w-md">
            <h2 class="text-4xl md:text-5xl font-serif font-bold mb-6 leading-tight">Preservando o conhecimento para o futuro.</h2>
            <p class="text-emerald-200 text-lg font-light leading-relaxed">Acesse o sistema de gestão de acervo mais completo para bibliotecas modernas e clássicas.</p>
          </div>
          <footer class="relative z-10 text-emerald-400 text-sm">&copy; ${new Date().getFullYear()} Bibliotheca Inc.</footer>
        </aside>
        <section class="md:w-1/2 flex items-center justify-center p-8 md:p-12 bg-white">
          <div class="w-full max-w-md animate-fade-in">
            <header class="mb-10">
              <h2 class="text-3xl font-serif font-bold text-stone-800 mb-2">Bem-vindo de volta</h2>
              <p class="text-stone-500">Insira suas credenciais para acessar o painel.</p>
            </header>
            <form id="loginForm" class="space-y-6">
              <div class="space-y-2">
                <label class="text-sm font-medium text-stone-700 flex items-center gap-2">
                  <i data-lucide="user" class="w-4 h-4 text-stone-400"></i> Email
                </label>
                <input type="email" id="emailInput" placeholder="bibliotecario@bibliotheca.com" class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-stone-800" required>
              </div>
              <div class="space-y-2">
                <label class="text-sm font-medium text-stone-700 flex items-center gap-2">
                  <i data-lucide="lock" class="w-4 h-4 text-stone-400"></i> Senha
                </label>
                <input type="password" id="passInput" placeholder="••••••••" class="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-stone-800" required>
              </div>
              <button type="submit" class="w-full bg-emerald-900 text-white py-3.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-emerald-800 transition-all hover:scale-[1.01]">
                Acessar Sistema <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </form>
          </div>
        </section>
      </main>
    `;
  },

  renderHeader() {
    const navItem = (view, label, icon) => `
      <button onclick="App.navigate('${view}')" class="flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 font-medium text-sm ${this.state.currentView === view ? 'bg-emerald-900 text-white shadow-md' : 'text-stone-600 hover:bg-stone-200 hover:text-emerald-900'}">
        <i data-lucide="${icon}" class="w-4 h-4"></i>
        <span>${label}</span>
      </button>
    `;

    return `
      <header class="sticky top-0 z-50 bg-[#f5f5f4]/80 backdrop-blur-md border-b border-stone-200 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div class="flex items-center gap-3">
             <div class="bg-emerald-900 text-white p-2 rounded-sm shadow-sm"><i data-lucide="library-big" class="w-6 h-6"></i></div>
             <div class="flex flex-col">
                <h1 class="text-2xl font-bold font-serif text-emerald-950 leading-none tracking-tight">Bibliotheca</h1>
                <span class="text-[10px] text-stone-500 uppercase tracking-[0.2em] font-medium">Sistema de Acervo</span>
             </div>
          </div>
          <nav class="hidden md:flex items-center gap-2 bg-stone-100 p-1.5 rounded-lg border border-stone-200/60">
            ${navItem('dashboard', 'Visão Geral', 'layout-dashboard')}
            ${navItem('books', 'Catálogo', 'book')}
            ${navItem('categories', 'Gêneros', 'tags')}
            ${navItem('locations', 'Locais', 'map')}
          </nav>
          <div class="flex items-center gap-4">
             <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-emerald-900 text-white flex items-center justify-center font-serif font-bold text-sm border-2 border-stone-200 cursor-default shadow-sm">A</div>
                <button onclick="App.logout()" class="text-stone-400 hover:text-red-600 transition-colors p-2 rounded-md hover:bg-red-50" title="Sair"><i data-lucide="log-out" class="w-5 h-5"></i></button>
             </div>
          </div>
        </div>
        <div class="md:hidden overflow-x-auto pb-3 px-4 flex gap-2 no-scrollbar border-t border-stone-200 bg-[#f5f5f4] pt-3">
            ${navItem('dashboard', 'Painel', 'layout-dashboard')}
            ${navItem('books', 'Livros', 'book')}
            ${navItem('categories', 'Gêneros', 'tags')}
            ${navItem('locations', 'Mapa', 'map')}
        </div>
      </header>
    `;
  },

  renderViewTitle() {
    let title = '', desc = '';
    switch(this.state.currentView) {
      case 'dashboard': title = 'Painel de Controle'; desc = 'Visão panorâmica e métricas do sistema.'; break;
      case 'books': title = 'Registro Bibliográfico'; desc = 'Gerenciamento detalhado de volumes e obras.'; break;
      case 'categories': title = 'Classificação Temática'; desc = 'Organize seu acervo por gêneros e temas.'; break;
      case 'locations': title = 'Geografia do Acervo'; desc = 'Gerencie estantes, corredores e salas.'; break;
    }
    return `
      <div class="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-300 pb-6">
          <div>
              <h2 class="text-4xl font-serif font-bold text-stone-800 tracking-tight">${title}</h2>
              <p class="text-stone-500 mt-2 font-light text-lg">${desc}</p>
          </div>
      </div>
    `;
  },

  renderFooter() {
    return `
      <footer class="border-t border-stone-200 bg-white py-8 mt-12">
        <div class="max-w-7xl mx-auto px-6 text-center text-stone-400 text-sm font-serif">
            <p>&copy; ${new Date().getFullYear()} Bibliotheca - Sistema de Gestão de Acervo.</p>
        </div>
      </footer>
    `;
  },

  renderCurrentView() {
    switch(this.state.currentView) {
      case 'dashboard': return this.renderDashboard();
      case 'books': return this.renderBooks();
      case 'categories': return this.renderCategories();
      case 'locations': return this.renderLocations();
      default: return '';
    }
  },

  // --- VIEWS ---

  renderDashboard() {
    const totalBooks = this.state.books.length;
    const totalCats = this.state.categories.length;
    const totalLocs = this.state.locations.length;
    const newBooks = this.state.books.filter(b => new Date(b.addedAt).getMonth() === new Date().getMonth()).length;

    const stats = [
      { l: 'Total de Livros', v: totalBooks, i: 'book-open', c: 'bg-blue-500', t: 'text-blue-500' },
      { l: 'Gêneros', v: totalCats, i: 'layers', c: 'bg-purple-500', t: 'text-purple-500' },
      { l: 'Locais', v: totalLocs, i: 'map-pin', c: 'bg-emerald-500', t: 'text-emerald-500' },
      { l: 'Novos (Este Mês)', v: newBooks, i: 'trending-up', c: 'bg-amber-500', t: 'text-amber-500' }
    ];

    const categoryData = this.state.categories.map(cat => ({
      name: cat.name,
      count: this.state.books.filter(b => b.categoryId === cat.id).length
    })).sort((a, b) => b.count - a.count).slice(0, 6);
    
    // Normalize for bar width
    const maxCount = Math.max(...categoryData.map(d => d.count), 1);

    return `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${stats.map(s => `
          <div class="bg-white p-6 rounded-xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-stone-500 mb-1">${s.l}</p>
                <h3 class="text-3xl font-serif font-bold text-stone-800">${s.v}</h3>
              </div>
              <div class="p-3 rounded-lg ${s.c} bg-opacity-10 text-opacity-100">
                <i data-lucide="${s.i}" class="w-6 h-6 ${s.t}"></i>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 bg-white p-6 rounded-xl border border-stone-200 shadow-sm">
          <h3 className="text-lg font-serif font-bold text-stone-800 mb-6">Distribuição por Gênero</h3>
          <div class="h-64 overflow-y-auto pr-2">
             ${categoryData.length > 0 ? categoryData.map((d, i) => `
               <div class="chart-bar-container">
                 <div class="chart-label" title="${d.name}">${d.name}</div>
                 <div class="chart-bar-bg">
                   <div class="chart-bar-fill ${i % 2 === 0 ? '' : 'light'}" style="width: ${(d.count / maxCount) * 100}%"></div>
                   <span class="chart-value">${d.count}</span>
                 </div>
               </div>
             `).join('') : '<div class="text-stone-400 text-center py-10">Sem dados</div>'}
          </div>
        </div>

        <div class="bg-white p-6 rounded-xl border border-stone-200 shadow-sm">
           <h3 class="text-lg font-serif font-bold text-stone-800 mb-6">Atividade Recente</h3>
           <div class="space-y-4">
             ${this.state.books.slice(0, 4).map(b => `
               <div class="flex items-start gap-3 pb-3 border-b border-stone-100 last:border-0 last:pb-0">
                  <div class="w-8 h-10 bg-stone-200 rounded-sm flex-shrink-0 flex items-center justify-center text-stone-400">
                    <i data-lucide="book-open" class="w-4 h-4"></i>
                  </div>
                  <div>
                    <p class="text-sm font-bold text-stone-800 line-clamp-1">${b.title}</p>
                    <p class="text-xs text-stone-500">${b.author}</p>
                    <p class="text-[10px] text-stone-400 mt-1">${new Date(b.addedAt).toLocaleDateString()}</p>
                  </div>
               </div>
             `).join('')}
             ${this.state.books.length === 0 ? '<p class="text-stone-400 text-sm">Nenhum livro registrado.</p>' : ''}
           </div>
        </div>
      </div>
    `;
  },

  renderBooks() {
    const isEditing = !!this.state.editingId || Object.keys(this.state.formData).length > 0;
    
    // Form HTML
    const formHtml = `
      <div class="bg-white p-6 rounded-xl border border-stone-200 shadow-lg animate-fade-in mb-6">
        <div class="flex justify-between items-center mb-6">
          <h3 class="text-lg font-serif font-bold text-stone-800">${this.state.editingId ? 'Editar Livro' : 'Adicionar Novo Livro'}</h3>
          <button onclick="App.cancelEdit()" class="text-stone-400 hover:text-stone-600"><i data-lucide="x" class="w-5 h-5"></i></button>
        </div>
        <form id="bookForm" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="col-span-1 md:col-span-2">
            <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">Título</label>
            <input required name="title" class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none" value="${this.state.formData.title || ''}">
          </div>
          <div>
            <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">Autor</label>
            <input required name="author" class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none" value="${this.state.formData.author || ''}">
          </div>
          <div>
            <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">ISBN (Opcional)</label>
            <input name="isbn" class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none" value="${this.state.formData.isbn || ''}">
          </div>
          <div>
            <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">Ano</label>
            <input type="number" name="year" class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none" value="${this.state.formData.year || ''}">
          </div>
          <div>
            <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">Categoria</label>
            <select required name="categoryId" class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none bg-white">
              <option value="">Selecione...</option>
              ${this.state.categories.map(c => `<option value="${c.id}" ${this.state.formData.categoryId === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">Localização</label>
            <select required name="locationId" class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none bg-white">
              <option value="">Selecione...</option>
              ${this.state.locations.map(l => `<option value="${l.id}" ${this.state.formData.locationId === l.id ? 'selected' : ''}>${l.name}</option>`).join('')}
            </select>
          </div>
          <div class="col-span-1 md:col-span-2 flex justify-end gap-3 pt-4">
            <button type="button" onclick="App.cancelEdit()" class="px-4 py-2 text-stone-600 hover:bg-stone-100 rounded-md">Cancelar</button>
            <button type="submit" class="px-6 py-2 bg-emerald-900 text-white rounded-md hover:bg-emerald-800 flex items-center gap-2 shadow-sm">
              <i data-lucide="save" class="w-4 h-4"></i> Salvar
            </button>
          </div>
        </form>
      </div>
    `;

    return `
      <div class="space-y-6">
        <div class="flex justify-end">
           ${!isEditing ? `<button onclick="App.state.formData={}; App.render()" class="flex items-center justify-center gap-2 bg-emerald-900 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 transition-colors shadow-sm font-medium text-sm"><i data-lucide="plus" class="w-4 h-4"></i> Novo Livro</button>` : ''}
        </div>
        ${isEditing ? formHtml : ''}
        
        <div class="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-stone-50 border-b border-stone-200 text-xs text-stone-500 uppercase font-medium tracking-wider">
                <th class="p-4">Título / Autor</th>
                <th class="p-4 hidden sm:table-cell">Categoria</th>
                <th class="p-4 hidden md:table-cell">Local</th>
                <th class="p-4 hidden lg:table-cell">Ano</th>
                <th class="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-100">
              ${this.state.books.map(book => {
                 const cat = this.state.categories.find(c => c.id === book.categoryId);
                 const loc = this.state.locations.find(l => l.id === book.locationId);
                 return `
                   <tr class="hover:bg-stone-50 transition-colors group">
                     <td class="p-4">
                       <div class="font-bold text-stone-800">${book.title}</div>
                       <div class="text-sm text-stone-500">${book.author}</div>
                     </td>
                     <td class="p-4 hidden sm:table-cell text-sm text-stone-600">
                       <span class="bg-stone-100 px-2 py-1 rounded text-xs border border-stone-200">${cat?.name || 'N/A'}</span>
                     </td>
                     <td class="p-4 hidden md:table-cell text-sm text-stone-600">${loc?.name || 'N/A'}</td>
                     <td class="p-4 hidden lg:table-cell text-sm text-stone-500 font-mono">${book.year || '-'}</td>
                     <td class="p-4 text-right">
                       <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onclick='App.startEdit(${JSON.stringify(book)})' class="p-2 text-stone-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-full transition-colors"><i data-lucide="edit-2" class="w-4 h-4"></i></button>
                         <button onclick="App.deleteItem('books', '${book.id}')" class="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                       </div>
                     </td>
                   </tr>
                 `;
              }).join('')}
              ${this.state.books.length === 0 ? '<tr><td colspan="5" class="p-8 text-center text-stone-400">Nenhum livro encontrado.</td></tr>' : ''}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderCategories() {
    const isAdding = !!this.state.editingId || Object.keys(this.state.formData).length > 0;
    
    return `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-1">
          <div class="bg-white p-6 rounded-xl border border-stone-200 shadow-sm transition-all duration-300 ${isAdding ? 'ring-2 ring-emerald-500/20' : ''}">
             <div class="flex justify-between items-center mb-6">
                <h3 class="text-lg font-serif font-bold text-stone-800">${this.state.editingId ? 'Editar Categoria' : 'Nova Categoria'}</h3>
                ${isAdding ? `<button onclick="App.cancelEdit()" class="text-xs text-stone-400 hover:text-stone-600">Cancelar</button>` : ''}
             </div>
             
             <form id="catForm" class="space-y-4">
                <div>
                  <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">Nome</label>
                  <input required name="name" placeholder="Ex: Ficção, História..." class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none" value="${this.state.formData.name || ''}" onfocus="App.updateFormData('name', this.value)">
                </div>
                <div>
                  <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">Descrição</label>
                  <textarea rows="3" name="description" class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none resize-none">${this.state.formData.description || ''}</textarea>
                </div>
                <button type="submit" class="w-full py-2 bg-emerald-900 text-white rounded-md hover:bg-emerald-800 flex items-center justify-center gap-2 shadow-sm">
                  <i data-lucide="${this.state.editingId ? 'save' : 'plus'}" class="w-4 h-4"></i> ${this.state.editingId ? 'Atualizar' : 'Adicionar'}
                </button>
             </form>
          </div>
        </div>

        <div class="lg:col-span-2">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${this.state.categories.map(cat => `
              <div class="group bg-white p-5 rounded-lg border border-stone-200 hover:border-emerald-300 hover:shadow-md transition-all">
                <div class="flex justify-between items-start">
                  <div class="flex items-start gap-3">
                    <div class="p-2 bg-stone-100 rounded-md text-stone-400 group-hover:text-emerald-700 transition-colors">
                      <i data-lucide="tag" class="w-5 h-5"></i>
                    </div>
                    <div>
                      <h4 class="font-bold text-stone-800">${cat.name}</h4>
                      <p class="text-sm text-stone-500 mt-1 line-clamp-2">${cat.description || 'Sem descrição.'}</p>
                    </div>
                  </div>
                  <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onclick='App.startEdit(${JSON.stringify(cat)})' class="p-1.5 text-stone-400 hover:text-emerald-700 rounded hover:bg-emerald-50"><i data-lucide="edit-2" class="w-4 h-4"></i></button>
                     <button onclick="App.deleteItem('categories', '${cat.id}')" class="p-1.5 text-stone-400 hover:text-red-600 rounded hover:bg-red-50"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
                  </div>
                </div>
              </div>
            `).join('')}
            ${this.state.categories.length === 0 ? '<div class="col-span-2 p-10 text-center border-2 border-dashed border-stone-200 rounded-xl text-stone-400">Nenhuma categoria cadastrada.</div>' : ''}
          </div>
        </div>
      </div>
    `;
  },

  renderLocations() {
    return `
      <div class="flex flex-col gap-8">
        <div class="bg-white p-6 rounded-xl border border-stone-200 shadow-sm">
          <h3 class="text-lg font-serif font-bold text-stone-800 mb-4">${this.state.editingId ? 'Editar Local' : 'Novo Local'}</h3>
          <form id="locForm" class="flex flex-col md:flex-row gap-4 items-end">
            <div class="flex-1 w-full">
              <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">Identificação</label>
              <input required name="name" placeholder="Ex: Corredor A, Sala 3..." class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none" value="${this.state.formData.name || ''}">
            </div>
            <div class="w-full md:w-48">
               <label class="block text-xs font-bold text-stone-500 uppercase tracking-wide mb-1">Tipo</label>
               <select required name="type" class="w-full px-3 py-2 border border-stone-200 rounded-md focus:ring-2 focus:ring-emerald-500/20 outline-none bg-white">
                 <option value="">Selecione...</option>
                 ${LOCATION_TYPES.map(t => `<option value="${t.value}" ${this.state.formData.type === t.value ? 'selected' : ''}>${t.label}</option>`).join('')}
               </select>
            </div>
            <div class="flex gap-2 w-full md:w-auto">
              ${this.state.editingId ? `<button type="button" onclick="App.cancelEdit()" class="px-4 py-2 border border-stone-300 rounded-md text-stone-600 hover:bg-stone-50">Cancelar</button>` : ''}
              <button type="submit" class="flex-1 md:flex-none px-6 py-2 bg-emerald-900 text-white rounded-md hover:bg-emerald-800 flex items-center justify-center gap-2 shadow-sm whitespace-nowrap">
                <i data-lucide="${this.state.editingId ? 'save' : 'plus'}" class="w-4 h-4"></i> ${this.state.editingId ? 'Salvar' : 'Adicionar'}
              </button>
            </div>
          </form>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          ${this.state.locations.map(loc => `
            <div class="relative bg-white p-6 rounded-xl border border-stone-200 hover:border-emerald-300 shadow-sm hover:shadow-md transition-all group">
               <div class="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white p-1 rounded-md shadow-sm border border-stone-100">
                  <button onclick='App.startEdit(${JSON.stringify(loc)})' class="p-1.5 text-stone-400 hover:text-emerald-700"><i data-lucide="edit-2" class="w-3.5 h-3.5"></i></button>
                  <button onclick="App.deleteItem('locations', '${loc.id}')" class="p-1.5 text-stone-400 hover:text-red-600"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
               </div>
               <div class="flex flex-col items-center text-center gap-3">
                 <div class="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center text-emerald-800 mb-2"><i data-lucide="map-pin" class="w-6 h-6"></i></div>
                 <h4 class="font-bold text-stone-800 text-lg">${loc.name}</h4>
                 <span class="text-xs uppercase tracking-wider font-bold text-stone-400 bg-stone-50 px-2 py-1 rounded-full border border-stone-100">
                   ${LOCATION_TYPES.find(t => t.value === loc.type)?.label}
                 </span>
               </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  // --- EVENT HANDLERS ---
  attachEvents() {
    // Login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.onsubmit = (e) => {
        e.preventDefault();
        this.login(document.getElementById('emailInput').value, document.getElementById('passInput').value);
      };
    }

    // Book Form
    const bookForm = document.getElementById('bookForm');
    if (bookForm) {
      bookForm.onsubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(bookForm);
        const data = Object.fromEntries(formData.entries());
        data.year = parseInt(data.year) || undefined;
        
        if (this.state.editingId) {
          this.updateItem('books', { ...this.state.books.find(b => b.id === this.state.editingId), ...data });
        } else {
          this.addItem('books', { ...data, id: crypto.randomUUID(), addedAt: new Date().toISOString() });
        }
      };
    }

    // Category Form
    const catForm = document.getElementById('catForm');
    if (catForm) {
      const inputs = catForm.querySelectorAll('input, textarea');
      inputs.forEach(input => {
        input.oninput = (e) => {
          this.state.formData[e.target.name] = e.target.value;
        };
        // Simple auto-start edit mode if typing in empty form (optional, simplified here)
      });
      
      catForm.onsubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(catForm);
        const data = Object.fromEntries(formData.entries());
        if (this.state.editingId) {
          this.updateItem('categories', { ...this.state.categories.find(c => c.id === this.state.editingId), ...data });
        } else {
          this.addItem('categories', { ...data, id: crypto.randomUUID() });
        }
      };
    }

    // Location Form
    const locForm = document.getElementById('locForm');
    if (locForm) {
      locForm.onsubmit = (e) => {
        e.preventDefault();
        const formData = new FormData(locForm);
        const data = Object.fromEntries(formData.entries());
        if (this.state.editingId) {
          this.updateItem('locations', { ...this.state.locations.find(l => l.id === this.state.editingId), ...data });
        } else {
          this.addItem('locations', { ...data, id: crypto.randomUUID() });
        }
      };
    }
  }
};

// Start the app
App.init();