import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileUp,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { AuthUser } from '../services/authService';
import {
  EMPLOYEES_STORAGE_KEY,
  EMPLOYEES_SYNC_EVENT,
  getEmployeesList,
} from '../services/employeesService';
import {
  createTaskDirective,
  deleteTaskDirective,
  reviewTaskDirective,
  submitTaskReport,
  type TaskDirective,
} from '../services/tasksService';
import { formatSpaceNumber } from '../services/treasuryService';
import type { Employee } from '../types/employees';

interface TasksControlTabProps {
  currentUser: AuthUser;
  tasks: TaskDirective[];
}

function readProofFile(
  file: File,
  onReady: (dataUrl: string, fileName: string) => void
): void {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onReady(reader.result, file.name);
    }
  };
  reader.readAsDataURL(file);
}

export function TasksControlTab({ currentUser, tasks }: TasksControlTabProps) {
  const isAdmin = currentUser.role === 'ADMIN';
  const [employees, setEmployees] = useState<Employee[]>(getEmployeesList);

  // Admin form state
  const assignableEmployees = useMemo(
    () =>
      employees.filter(
        (e) =>
          (e.role === 'OPERATOR' || e.role === 'CASHIER') &&
          e.status !== 'BLOCKED'
      ),
    [employees]
  );

  const [selectedEmpId, setSelectedEmpId] = useState<string>(
    () => assignableEmployees[0]?.id ?? ''
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [penaltyAmount, setPenaltyAmount] = useState('0');
  const [rewardAmount, setRewardAmount] = useState('50000');
  const [xpReward, setXpReward] = useState('10');
  const [deadline, setDeadline] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [formError, setFormError] = useState<string | null>(null);

  // Employee report submission state (per task id)
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});
  const [reportProofs, setReportProofs] = useState<
    Record<string, { dataUrl: string; fileName: string }>
  >({});

  useEffect(() => {
    const syncEmployees = () => setEmployees(getEmployeesList());
    const onStorage = (e: StorageEvent) => {
      if (e.key === EMPLOYEES_STORAGE_KEY || e.key === null) {
        syncEmployees();
      }
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(EMPLOYEES_SYNC_EVENT, syncEmployees);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(EMPLOYEES_SYNC_EVENT, syncEmployees);
    };
  }, []);

  const effectiveSelectedEmpId =
    assignableEmployees.some((e) => e.id === selectedEmpId)
      ? selectedEmpId
      : (assignableEmployees[0]?.id ?? '');

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const target = assignableEmployees.find(
      (emp) => emp.id === effectiveSelectedEmpId
    );
    if (!target) {
      setFormError('Iltimos, ijrochi xodimni tanlang.');
      return;
    }
    if (!title.trim()) {
      setFormError('Vazifa sarlavhasini kiriting.');
      return;
    }

    createTaskDirective({
      title: title.trim(),
      description: description.trim() || 'Tezkor ijro talab etiladi.',
      assignedToUserId: target.id,
      assignedToCode: target.code,
      assignedToName: target.fullName,
      assignedToRole: target.role,
      assignedByUserId: currentUser.id,
      assignedByName: currentUser.fullName,
      penaltyAmount: Math.max(0, Number(penaltyAmount) || 0),
      rewardAmount: Math.max(0, Number(rewardAmount) || 0),
      xpReward: Math.max(0, Number(xpReward) || 0),
      deadline: deadline || new Date().toISOString().slice(0, 10),
    });

    setTitle('');
    setDescription('');
  };

  const visibleTasks = useMemo(() => {
    if (isAdmin) return tasks;
    return tasks.filter(
      (t) =>
        t.assignedToUserId === currentUser.id ||
        (currentUser.code && t.assignedToCode === currentUser.code)
    );
  }, [isAdmin, tasks, currentUser.id, currentUser.code]);

  const resolveAssigneeName = (task: TaskDirective): string => {
    const found =
      employees.find((e) => e.id === task.assignedToUserId) ??
      employees.find((e) => e.code === task.assignedToCode);
    return found?.fullName || task.assignedToName;
  };

  const activeCount = visibleTasks.filter(
    (t) => t.status === 'PENDING' || t.status === 'SUBMITTED'
  ).length;
  const completedCount = visibleTasks.filter(
    (t) => t.status === 'APPROVED'
  ).length;

  return (
    <div className="grid grid-cols-1 gap-6 bg-slate-50/50 p-5 lg:grid-cols-12">
      {/* Left Column: Admin Task Creator OR Employee Hub */}
      <div className="lg:col-span-5">
        {isAdmin ? (
          <form
            onSubmit={handleCreateTask}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                <ClipboardCheck className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold tracking-wider text-slate-900 uppercase">
                  TOPSHIRIQ BERISH CENTER
                </h3>
                <p className="text-[11px] text-slate-500">
                  Xodimga vazifa, muddat, bonus va jarima belgilash
                </p>
              </div>
            </div>

            {formError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600 uppercase">
                Xodim (Ijrochi)
              </label>
              <select
                value={effectiveSelectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500"
              >
                {assignableEmployees.length === 0 ? (
                  <option value="">Faol Operator/Kassir topilmadi</option>
                ) : (
                  assignableEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName} (
                      {emp.role === 'CASHIER' ? 'KASSIR' : emp.role}) ·{' '}
                      {emp.code}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600 uppercase">
                Vazifa sarlavhasi
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masalan: Kunlik shartnomalarni tekshirish"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600 uppercase">
                Tavsif
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Batafsil ko‘rsatma va talablar..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-rose-600 uppercase">
                  PENALTY (Jarima, UZS)
                </label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={penaltyAmount}
                  onChange={(e) => setPenaltyAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-emerald-600 uppercase">
                  REWARD (Bonus, UZS)
                </label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={rewardAmount}
                  onChange={(e) => setRewardAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600 uppercase">
                  XP Mukofot
                </label>
                <input
                  type="number"
                  min={0}
                  step={5}
                  value={xpReward}
                  onChange={(e) => setXpReward(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 tabular-nums outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600 uppercase">
                  SYNC DEADLINE (Muddat)
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-emerald-700"
            >
              <Send className="h-3.5 w-3.5" />
              <span>TOPSHIRIQNI YUBORISH</span>
            </button>
          </form>
        ) : (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold tracking-wider text-slate-900 uppercase">
                  OPERATIONAL AGENT HUB
                </h3>
                <p className="text-[11px] text-slate-500">
                  {currentUser.fullName} ·{' '}
                  {currentUser.role === 'CASHIER' ? 'KASSIR' : currentUser.role}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 text-xs leading-relaxed font-medium text-emerald-900">
              Siz faqat berilgan vazifalarni bajarish va hisobot berish huquqiga
              egasiz.
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase">
                  Faol vazifalar
                </p>
                <p className="mt-1 text-lg font-extrabold text-amber-600 tabular-nums">
                  {activeCount} ta
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase">
                  Tasdiqlangan
                </p>
                <p className="mt-1 text-lg font-extrabold text-emerald-600 tabular-nums">
                  {completedCount} ta
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: ACTIVE DIRECTIVES NODE */}
      <div className="lg:col-span-7">
        <div className="flex h-full min-h-[420px] flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-200/70">
                <UserCheck className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-xs font-extrabold tracking-wider text-slate-900 uppercase">
                  ACTIVE DIRECTIVES NODE
                </h3>
                <p className="text-[11px] text-slate-500">
                  {isAdmin
                    ? 'Barcha xodimlarga berilgan topshiriqlar va nazorat'
                    : 'Sizga biriktirilgan topshiriqlar ro‘yxati'}
                </p>
              </div>
            </div>

            <span className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white tabular-nums">
              {visibleTasks.length} ta topshiriq
            </span>
          </div>

          {visibleTasks.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-14 text-center text-xs font-medium text-slate-400">
              {isAdmin
                ? 'Hozircha berilgan topshiriqlar yo‘q. Chap tomondagi forma orqali yangi vazifa yuboring.'
                : 'Sizga hozircha faol vazifalar biriktirilmagan.'}
            </div>
          ) : (
            <div className="mt-4 max-h-[540px] space-y-3 overflow-y-auto pr-1">
              {visibleTasks.map((task) => {
                const assigneeName = resolveAssigneeName(task);
                const statusMeta =
                  task.status === 'APPROVED'
                    ? {
                        label: 'TASDIQLANDI',
                        cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
                      }
                    : task.status === 'SUBMITTED'
                      ? {
                          label: 'TEKSHIRILMOQDA',
                          cls: 'border-sky-200 bg-sky-50 text-sky-700',
                        }
                      : task.status === 'REJECTED'
                        ? {
                            label: 'QAYTA ISHLASH',
                            cls: 'border-rose-200 bg-rose-50 text-rose-700',
                          }
                        : {
                            label: 'KUTILMOQDA',
                            cls: 'border-amber-200 bg-amber-50 text-amber-700',
                          };

                const proofDraft = reportProofs[task.id];
                const noteDraft = reportNotes[task.id] ?? '';

                return (
                  <article
                    key={task.id}
                    className="space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">
                            {task.title}
                          </h4>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusMeta.cls}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">
                          {task.description}
                        </p>
                      </div>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => deleteTaskDirective(task.id)}
                          title="Topshiriqni o‘chirish"
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px]">
                      <span className="font-semibold text-slate-700">
                        Ijrochi: <strong className="text-slate-900">{assigneeName}</strong> (
                        {task.assignedToRole === 'CASHIER'
                          ? 'KASSIR'
                          : task.assignedToRole}
                        )
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Calendar className="h-3 w-3" />
                        {task.deadline}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 tabular-nums">
                        <Award className="h-3 w-3" />+
                        {formatSpaceNumber(task.rewardAmount)} UZS · +{task.xpReward} XP
                      </span>
                      {task.penaltyAmount > 0 && (
                        <span className="inline-flex items-center gap-1 font-bold text-rose-600 tabular-nums">
                          <AlertTriangle className="h-3 w-3" />-
                          {formatSpaceNumber(task.penaltyAmount)} UZS
                        </span>
                      )}
                    </div>

                    {/* Submitted report display */}
                    {(task.submissionNote || task.submissionProof) && (
                      <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                        <p className="text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                          Yuborilgan hisobot / dalil
                        </p>
                        {task.submissionNote && (
                          <p className="mt-1 font-medium text-slate-800">
                            {task.submissionNote}
                          </p>
                        )}
                        {task.submissionProof && (
                          <div className="mt-2">
                            {task.submissionProof.startsWith('data:image/') ? (
                              <img
                                src={task.submissionProof}
                                alt={task.submissionFileName || 'Dalil'}
                                className="max-h-36 rounded-lg border border-slate-200 object-cover"
                              />
                            ) : (
                              <a
                                href={task.submissionProof}
                                download={task.submissionFileName || 'dalil'}
                                className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 hover:underline"
                              >
                                <FileUp className="h-3.5 w-3.5" />
                                <span>
                                  {task.submissionFileName || 'Yuklangan fayl'}
                                </span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Employee action: submit report */}
                    {!isAdmin &&
                      (task.status === 'PENDING' || task.status === 'REJECTED') && (
                        <div className="space-y-2 border-t border-slate-200/80 pt-3">
                          <input
                            type="text"
                            value={noteDraft}
                            onChange={(e) =>
                              setReportNotes((prev) => ({
                                ...prev,
                                [task.id]: e.target.value,
                              }))
                            }
                            placeholder="Bajarilgan ish bo‘yicha hisobot yozing..."
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">
                              <FileUp className="h-3.5 w-3.5 text-emerald-600" />
                              <span>
                                {proofDraft
                                  ? proofDraft.fileName
                                  : 'Dalil / Rasm yuklash'}
                              </span>
                              <input
                                type="file"
                                accept="image/*,.pdf,.doc,.docx"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  readProofFile(file, (dataUrl, fileName) => {
                                    setReportProofs((prev) => ({
                                      ...prev,
                                      [task.id]: { dataUrl, fileName },
                                    }));
                                  });
                                }}
                              />
                            </label>

                            <button
                              type="button"
                              onClick={() => {
                                if (!noteDraft.trim() && !proofDraft) return;
                                submitTaskReport(
                                  task.id,
                                  noteDraft || 'Hisobot topshirildi',
                                  proofDraft?.dataUrl,
                                  proofDraft?.fileName
                                );
                                setReportNotes((prev) => ({
                                  ...prev,
                                  [task.id]: '',
                                }));
                                setReportProofs((prev) => {
                                  const copy = { ...prev };
                                  delete copy[task.id];
                                  return copy;
                                });
                              }}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-[11px] font-bold text-white uppercase shadow-xs hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>HISOBOTNI TOPSHIRISH</span>
                            </button>
                          </div>
                        </div>
                      )}

                    {/* Admin action: review submitted report */}
                    {isAdmin && task.status === 'SUBMITTED' && (
                      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200/80 pt-3">
                        <button
                          type="button"
                          onClick={() => reviewTaskDirective(task.id, 'REJECTED')}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>RAD ETISH</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewTaskDirective(task.id, 'APPROVED')}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>TASDIQLASH</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
