const vscode = require('vscode');

let previousEditor = null;
let currentEditor = null;
let isToggling = false;

let previousTerminal = null;
let currentTerminal = null;
let isTogglingTerminal = false;

function activate(context) {
    // Track tab changes
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor((editor) => {
            if (isToggling) return;
            if (editor && currentEditor && editor !== currentEditor) {
                previousEditor = currentEditor;
                currentEditor = editor;
            } else if (editor && !currentEditor) {
                currentEditor = editor;
            }
        })
    );

    // Track terminal changes
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTerminal((terminal) => {
            if (isTogglingTerminal || !terminal) return;
            if (currentTerminal && terminal !== currentTerminal) {
                previousTerminal = currentTerminal;
            }
            currentTerminal = terminal;
        })
    );

    // Clean up closed terminals
    context.subscriptions.push(
        vscode.window.onDidCloseTerminal((terminal) => {
            if (previousTerminal === terminal) previousTerminal = null;
            if (currentTerminal === terminal) currentTerminal = null;
        })
    );

    // Initialize
    currentEditor = vscode.window.activeTextEditor;
    currentTerminal = vscode.window.activeTerminal || null;

    // Toggle editor tabs
    context.subscriptions.push(
        vscode.commands.registerCommand('toggleRecentTab.toggle', async () => {
            if (!previousEditor) return;

            const targetDoc = previousEditor.document;
            const isStillOpen = vscode.workspace.textDocuments.some(
                (doc) => doc.uri.toString() === targetDoc.uri.toString()
            );

            if (!isStillOpen) {
                previousEditor = null;
                return;
            }

            isToggling = true;
            const temp = currentEditor;
            currentEditor = previousEditor;
            previousEditor = temp;

            await vscode.window.showTextDocument(currentEditor.document, {
                viewColumn: currentEditor.viewColumn,
                preserveFocus: false,
            });
            isToggling = false;
        })
    );

    // Toggle terminals
    context.subscriptions.push(
        vscode.commands.registerCommand('toggleRecentTab.toggleTerminal', () => {
            if (!previousTerminal) return;

            // Check it's still alive
            const isStillOpen = vscode.window.terminals.includes(previousTerminal);
            if (!isStillOpen) {
                previousTerminal = null;
                return;
            }

            isTogglingTerminal = true;
            const temp = currentTerminal;
            currentTerminal = previousTerminal;
            previousTerminal = temp;

            currentTerminal.show();
            isTogglingTerminal = false;
        })
    );
}

function deactivate() {}

module.exports = { activate, deactivate };
