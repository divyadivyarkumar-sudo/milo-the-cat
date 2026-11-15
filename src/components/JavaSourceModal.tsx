import { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import readmeMd from '../../CAT_QUEST/README.md?raw';
import mainJava from '../../CAT_QUEST/src/Main.java?raw';
import gameJava from '../../CAT_QUEST/src/Game.java?raw';
import gamePanelJava from '../../CAT_QUEST/src/GamePanel.java?raw';
import gameMenuJava from '../../CAT_QUEST/src/GameMenu.java?raw';
import catJava from '../../CAT_QUEST/src/Cat.java?raw';
import coinJava from '../../CAT_QUEST/src/Coin.java?raw';
import enemyJava from '../../CAT_QUEST/src/Enemy.java?raw';
import platformJava from '../../CAT_QUEST/src/Platform.java?raw';
import powerUpJava from '../../CAT_QUEST/src/PowerUp.java?raw';
import levelJava from '../../CAT_QUEST/src/Level.java?raw';
import collisionJava from '../../CAT_QUEST/src/Collision.java?raw';
import soundManagerJava from '../../CAT_QUEST/src/SoundManager.java?raw';

interface JavaFile {
  name: string;
  path: string;
  content: string;
}

const JAVA_FILES: JavaFile[] = [
  { name: 'README.md', path: 'CAT_QUEST/README.md', content: readmeMd },
  { name: 'Main.java', path: 'CAT_QUEST/src/Main.java', content: mainJava },
  { name: 'Game.java', path: 'CAT_QUEST/src/Game.java', content: gameJava },
  { name: 'GamePanel.java', path: 'CAT_QUEST/src/GamePanel.java', content: gamePanelJava },
  { name: 'GameMenu.java', path: 'CAT_QUEST/src/GameMenu.java', content: gameMenuJava },
  { name: 'Cat.java', path: 'CAT_QUEST/src/Cat.java', content: catJava },
  { name: 'Coin.java', path: 'CAT_QUEST/src/Coin.java', content: coinJava },
  { name: 'Enemy.java', path: 'CAT_QUEST/src/Enemy.java', content: enemyJava },
  { name: 'Platform.java', path: 'CAT_QUEST/src/Platform.java', content: platformJava },
  { name: 'PowerUp.java', path: 'CAT_QUEST/src/PowerUp.java', content: powerUpJava },
  { name: 'Level.java', path: 'CAT_QUEST/src/Level.java', content: levelJava },
  { name: 'Collision.java', path: 'CAT_QUEST/src/Collision.java', content: collisionJava },
  { name: 'SoundManager.java', path: 'CAT_QUEST/src/SoundManager.java', content: soundManagerJava },
];

interface JavaSourceModalProps {
  open: boolean;
  onClose: () => void;
}

export function JavaSourceModal({ open, onClose }: JavaSourceModalProps) {
  const [selectedName, setSelectedName] = useState<string>('Main.java');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const activeFile = JAVA_FILES.find((f) => f.name === selectedName) ?? JAVA_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownload = (file: JavaFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 dark:bg-slate-950/85 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-5xl h-[86vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Java Swing Project Source Code
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Compile locally with: <span className="font-mono-num text-amber-600 dark:text-amber-400">javac -d out src/*.java && java -cp out Main</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 flex flex-col md:flex-row min-h-0">
          {/* File list */}
          <aside className="w-full md:w-56 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 overflow-y-auto p-3 flex md:flex-col gap-1">
            {JAVA_FILES.map((file) => (
              <button
                key={file.name}
                onClick={() => setSelectedName(file.name)}
                className={`px-3 py-2 text-left text-xs font-mono-num rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  file.name === activeFile.name
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {file.name}
              </button>
            ))}
          </aside>

          {/* Code pane */}
          <div className="flex-1 flex flex-col min-w-0 min-h-0">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70">
              <span className="text-xs font-mono-num text-slate-600 dark:text-slate-300">{activeFile.path}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => handleDownload(activeFile)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
              </div>
            </div>
            <pre className="flex-1 overflow-auto p-4 text-xs font-mono-num text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 leading-relaxed">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
