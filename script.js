document.addEventListener('DOMContentLoaded', () => {
    // --- Config & State ---
    const STORAGE_KEY = 'ai_notes_data';
    let notes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    let activeNoteId = null;

    // --- DOM Elements ---
    const notesListEl = document.getElementById('notes-list');
    const newNoteBtn = document.getElementById('new-note-btn');
    const noteCountEl = document.getElementById('note-count');
    const searchInput = document.getElementById('search-input');
    
    const editorContainer = document.getElementById('editor-container');
    const emptyState = document.getElementById('empty-state');
    const noteTitleInput = document.getElementById('note-title');
    const noteBodyInput = document.getElementById('note-body');
    const lastEditedEl = document.getElementById('last-edited');
    const deleteNoteBtn = document.getElementById('delete-note-btn');

    const aiTriggerBtn = document.getElementById('ai-tools-trigger');
    const aiPopover = document.getElementById('ai-popover');
    const closeAiPopover = document.getElementById('close-ai-popover');
    const aiLoading = document.getElementById('ai-loading');
    const aiOptions = document.querySelector('.ai-options');
    const aiActionBtns = document.querySelectorAll('.ai-option');

    // --- Core Functions ---

    function saveNotes() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
        renderNotesList();
        updateNoteCount();
    }

    function createNote() {
        const newNote = {
            id: Date.now().toString(),
            title: '',
            body: '',
            updatedAt: new Date().toISOString()
        };
        notes.unshift(newNote); // Add to top
        activeNoteId = newNote.id;
        saveNotes();
        loadNote(activeNoteId);
        // Auto-focus title
        noteTitleInput.focus();
    }

    function loadNote(id) {
        activeNoteId = id;
        const note = notes.find(n => n.id === id);
        if (!note) return;

        // Show editor, hide empty state
        emptyState.style.display = 'none';
        editorContainer.style.display = 'flex';

        // Populate fields
        noteTitleInput.value = note.title;
        noteBodyInput.value = note.body;
        updateLastEdited(note.updatedAt);
        
        // Update list active state
        renderNotesList();
    }

    function updateCurrentNote() {
        if (!activeNoteId) return;
        const note = notes.find(n => n.id === activeNoteId);
        if (note) {
            note.title = noteTitleInput.value;
            note.body = noteBodyInput.value;
            note.updatedAt = new Date().toISOString();
            
            // Move modified note to top
            notes = notes.filter(n => n.id !== activeNoteId);
            notes.unshift(note);
            
            saveNotes();
            updateLastEdited(note.updatedAt);
        }
    }

    function deleteCurrentNote() {
        if (!activeNoteId) return;
        if(confirm('Sei sicuro di voler eliminare questa nota?')) {
            notes = notes.filter(n => n.id !== activeNoteId);
            activeNoteId = null;
            saveNotes();
            
            editorContainer.style.display = 'none';
            emptyState.style.display = 'flex';
        }
    }

    function renderNotesList() {
        const query = searchInput.value.toLowerCase();
        notesListEl.innerHTML = '';
        
        const filteredNotes = notes.filter(note => {
             const titleMatch = (note.title || 'Nuova Nota').toLowerCase().includes(query);
             const bodyMatch = (note.body || '').toLowerCase().includes(query);
             return titleMatch || bodyMatch;
        });

        filteredNotes.forEach(note => {
            const el = document.createElement('div');
            el.className = `note-item ${note.id === activeNoteId ? 'active' : ''}`;
            el.onclick = () => loadNote(note.id);

            const displayTitle = note.title.trim() || 'Nuova Nota';
            const displayBody = note.body.trim() || 'Nessun testo';
            const dateStr = new Date(note.updatedAt).toLocaleDateString('it-IT', { day:'numeric', month:'numeric' });

            el.innerHTML = `
                <h3>${escapeHtml(displayTitle)}</h3>
                <div class="meta">
                    <span class="date">${dateStr}</span>
                    <span class="preview">${escapeHtml(displayBody)}</span>
                </div>
            `;
            notesListEl.appendChild(el);
        });
    }

    function updateNoteCount() {
        noteCountEl.textContent = notes.length;
    }

    function updateLastEdited(isoString) {
        const date = new Date(isoString);
        // Format: 'Modificato oggi alle 10:23'
        const timeStr = date.toLocaleTimeString('it-IT', { hour: '2-digit', minute:'2-digit' });
        const dateStr = date.toLocaleDateString('it-IT');
        lastEditedEl.textContent = `Modificato il ${dateStr} alle ${timeStr}`;
    }

    function escapeHtml(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // --- AI Simulation Logic ---

    function toggleAiPopover() {
        const isVisible = aiPopover.style.display === 'flex';
        aiPopover.style.display = isVisible ? 'none' : 'flex';
        // Reset state
        if (!isVisible) {
            aiOptions.style.display = 'flex';
            aiLoading.style.display = 'none';
        }
    }

    async function handleAiAction(action) {
        // Show loading
        aiOptions.style.display = 'none';
        aiLoading.style.display = 'flex';

        // Simulate network delay (1.5s - 2.5s)
        const delay = Math.random() * 1000 + 1500;
        await new Promise(r => setTimeout(r, delay));

        // Generate "AI" response based on action
        const currentText = noteBodyInput.value;
        let newBlock = "";

        switch(action) {
            case 'summarize':
                newBlock = `\n\n✨ **Riassunto AI**:\nIl testo principale parla di concetti chiave. Ecco i punti salienti:\n- Punto fondamentale 1\n- Punto fondamentale 2\n[Fine riassunto]`;
                break;
            case 'correct':
                 newBlock = `\n\n✨ **Correzione AI**:\nHo rivisto il testo per migliorare la grammatica. Il flusso risulta ora più naturale e professionale.`;
                break;
            case 'rewrite':
                 newBlock = `\n\n✨ **Riscritura AI (Tono Formale)**:\nIl contenuto precedente è stato riformulato per adattarsi a contesti più formali, mantenendo inalterato il significato originale.`;
                break;
        }

        // Append to note
        noteBodyInput.value += newBlock;
        updateCurrentNote();

        // Close popover
        toggleAiPopover();
    }

    // --- Event Listeners ---

    newNoteBtn.addEventListener('click', createNote);
    
    noteTitleInput.addEventListener('input', updateCurrentNote);
    noteBodyInput.addEventListener('input', updateCurrentNote);
    
    searchInput.addEventListener('input', renderNotesList);
    
    deleteNoteBtn.addEventListener('click', deleteCurrentNote);

    aiTriggerBtn.addEventListener('click', toggleAiPopover);
    closeAiPopover.addEventListener('click', toggleAiPopover);

    aiActionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            handleAiAction(action);
        });
    });

    // Close popover if clicking outside
    document.addEventListener('click', (e) => {
        if (!aiPopover.contains(e.target) && !aiTriggerBtn.contains(e.target)) {
            aiPopover.style.display = 'none';
        }
    });

    // Initial Load
    renderNotesList();
    updateNoteCount();
    
    // Select first note by default if exists
    // if (notes.length > 0) loadNote(notes[0].id); // Optional: disabled startup open for cleaner look
});
