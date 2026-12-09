import { useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Eye, Lock, Plus, RotateCcw, ShieldCheck, Trash2, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { PaginationControls } from "../../components/data-display/PaginationControls";
import { Button } from "../../components/ui/button";
import { gradesApi } from "../../api/gradesApi";
import { apiClient } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { apiErrorMessage } from "../../lib/apiErrorMessage";
import type { Grade, GradeInput } from "../../types/Grade";

const allUnitFields = ["u1", "u2", "u3", "u4", "u5", "u6", "u7", "u8", "u9"] as const;

export function GradesPage() {
  const { user } = useAuth();
  if (user?.role?.name === "Student") {
    return <StudentSiiPortal />;
  }
  return <AcademicStaffGradesView />;
}

function StudentSiiPortal() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"bienvenido" | "calificaciones" | "carga">("calificaciones");

  const gradesQuery = useQuery({
    queryKey: ["grades", "student-boleta"],
    queryFn: () => gradesApi.list({ page: 1, per_page: 50 }),
  });

  const grades = gradesQuery.data?.data ?? [];
  const totalCredits = grades.reduce((acc, g) => acc + (g.subject?.credits ?? 0), 0);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4 text-white">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Boleta Oficial de Calificaciones</p>
          <h1 className="mt-1 text-lg font-bold">{user?.name}</h1>
          <p className="text-xs text-slate-300">
            No. Control: <span className="font-mono font-semibold text-white">{user?.student_number ?? "20260001"}</span> · Grupo:{" "}
            <span className="font-semibold text-white">{grades[0]?.enrollment?.academic_group?.name ?? "TIC-901"}</span>
          </p>
        </div>
        <div className="flex gap-6 text-right text-xs">
          <div>
            <span className="block text-slate-300">Créditos cursados</span>
            <span className="text-base font-bold text-white">{totalCredits}</span>
          </div>
          <div>
            <span className="block text-slate-300">Promedio Acumulado</span>
            <span className="text-base font-bold text-emerald-400">85.53</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="mb-5 flex border-b border-slate-200 text-sm">
          {[
            { id: "bienvenido", label: "Bienvenido" },
            { id: "calificaciones", label: "Calificaciones" },
            { id: "carga", label: "Carga" },
          ].map((tab) => (
            <button
              className={`-mb-px rounded-t-xl border px-5 py-2.5 font-semibold transition-colors ${
                activeTab === tab.id
                  ? "border-slate-200 border-b-white bg-white text-indigo-800"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>

        {gradesQuery.isPending ? (
          <p className="py-8 text-center text-sm text-slate-600">Cargando boleta...</p>
        ) : activeTab === "bienvenido" ? (
          <div className="space-y-3 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">Bienvenido(a) a tu Boleta Académica, {user?.name}.</p>
            <p>Cuando cada docente cierre el acta de su materia al finalizar la semana de segundas oportunidades, tu calificación final aparecerá en la columna correspondiente.</p>
          </div>
        ) : activeTab === "calificaciones" ? (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[920px] border-collapse text-center text-xs">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="border-r border-slate-700 px-3 py-2.5 font-semibold">Semestre</th>
                  <th className="border-r border-slate-700 px-4 py-2.5 text-left font-semibold">Nombre</th>
                  <th className="border-r border-slate-700 px-3 py-2.5 font-semibold">Créditos</th>
                  {allUnitFields.map((_, i) => (
                    <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold" key={i}>Unidad {i + 1}</th>
                  ))}
                  <th className="px-3 py-2.5 font-semibold">Calificación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {grades.map((grade) => {
                  const unitsCount = grade.subject?.units_count ?? 4;
                  const isSubjectClosed = grade.subject?.closure_status === "closed_final" || grade.enrollment?.academic_group?.closure_status === "closed_final";

                  return (
                    <tr className="hover:bg-slate-50" key={grade.id}>
                      <td className="border-r border-slate-200 px-3 py-2.5">{grade.enrollment?.academic_group?.semester ?? "9"}</td>
                      <td className="border-r border-slate-200 px-4 py-2.5 text-left font-semibold text-slate-900">{grade.subject?.name}</td>
                      <td className="border-r border-slate-200 px-3 py-2.5">{grade.subject?.credits ?? 5}</td>
                      {allUnitFields.map((field, idx) => {
                        const raw = grade[field];
                        const isActiveUnit = idx < unitsCount;
                        const formatted = raw !== null && raw !== undefined ? Math.round(Number(raw)) : "";
                        const isFailed = formatted !== "" && Number(formatted) < 70;
                        return (
                          <td
                            className={`border-r border-slate-200 px-2.5 py-2.5 font-mono ${
                              !isActiveUnit ? "bg-slate-50/70" : isFailed ? "bg-red-50 font-bold text-red-700" : "text-slate-900"
                            }`}
                            key={field}
                          >
                            {formatted}
                          </td>
                        );
                      })}
                      <td className="px-3 py-2.5 font-mono font-bold">
                        {isSubjectClosed && grade.final_grade !== null ? (
                          Number(grade.final_grade) >= 70 ? (
                            <span className="text-indigo-800">{Math.round(Number(grade.final_grade))}</span>
                          ) : (
                            <span className="text-red-700">NA</span>
                          )
                        ) : ""}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="border-r border-slate-700 px-3 py-2.5 font-semibold">Clave</th>
                  <th className="border-r border-slate-700 px-4 py-2.5 font-semibold">Asignatura</th>
                  <th className="border-r border-slate-700 px-3 py-2.5 text-center font-semibold">Créditos</th>
                  <th className="border-r border-slate-700 px-3 py-2.5 text-center font-semibold">Unidades</th>
                  <th className="border-r border-slate-700 px-4 py-2.5 font-semibold">Docente Titular</th>
                  <th className="px-3 py-2.5 text-center font-semibold">Oportunidad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {grades.map((g) => (
                  <tr key={g.id}>
                    <td className="border-r border-slate-200 px-3 py-2.5 font-mono">{g.subject?.code}</td>
                    <td className="border-r border-slate-200 px-4 py-2.5 font-semibold">{g.subject?.name}</td>
                    <td className="border-r border-slate-200 px-3 py-2.5 text-center">{g.subject?.credits}</td>
                    <td className="border-r border-slate-200 px-3 py-2.5 text-center">{g.subject?.units_count}</td>
                    <td className="border-r border-slate-200 px-4 py-2.5">{g.subject?.teacher?.name ?? "Por asignar"}</td>
                    <td className="px-3 py-2.5 text-center">{g.opportunity ?? "Primera oportunidad"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function AcademicStaffGradesView() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canManageGrades = user?.role?.name === "Administrator" || user?.role?.name === "Department Head";
  const [page, setPage] = useState(1);
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const gradesQuery = useQuery({
    queryKey: ["grades", page],
    queryFn: () => gradesApi.list({ page, per_page: 25 }),
  });

  const enrollmentsQuery = useQuery({
    queryKey: ["enrollments-select"],
    queryFn: async () => (await apiClient.get("/enrollments", { params: { per_page: 100 } })).data.data,
    enabled: canManageGrades && showCreate,
  });

  const subjectsQuery = useQuery({
    queryKey: ["subjects-select"],
    queryFn: async () => (await apiClient.get("/subjects", { params: { per_page: 100 } })).data.data,
    enabled: canManageGrades && showCreate,
  });

  const createGrade = useMutation({
    mutationFn: gradesApi.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["grades"] });
      setShowCreate(false);
    },
  });

  const updateGrade = useMutation({
    mutationFn: (input: { id: number; grade: GradeInput }) => gradesApi.update(input.id, input.grade),
    onSuccess: async (updated) => {
      await queryClient.invalidateQueries({ queryKey: ["grades"] });
      setSelectedGrade(updated);
    },
  });

  const closeSubjectMutation = useMutation({
    mutationFn: async (input: { subjectId: number; stage: "open" | "second_chance" | "closed_final" }) => {
      return (await apiClient.post(`/subjects/${input.subjectId}/close`, { stage: input.stage })).data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["grades"] });
    },
  });

  const deleteGrade = useMutation({
    mutationFn: gradesApi.remove,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["grades"] });
      setSelectedGrade(null);
    },
  });

  function submitGrade(event: FormEvent<HTMLFormElement>, gradeId?: number, unitsCount = 6) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const grade: GradeInput = gradeId === undefined
      ? { enrollment_id: Number(form.get("enrollment_id")), subject_id: Number(form.get("subject_id")) }
      : {};

    for (let i = 1; i <= unitsCount; i++) {
      const field = `u${i}` as keyof GradeInput;
      const value = String(form.get(field) ?? "").trim();
      (grade as Record<string, string | null>)[field] = value === "" ? null : value;
    }

    const opportunity = String(form.get("opportunity") ?? "").trim();
    if (opportunity) grade.opportunity = opportunity;

    if (gradeId === undefined) createGrade.mutate(grade);
    else updateGrade.mutate({ id: gradeId, grade });
  }

  const grades = gradesQuery.data?.data ?? [];
  const managedSubjects = Array.from(
    new Map(grades.filter((g) => g.subject).map((g) => [g.subject!.id, g.subject!])).values()
  );

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-5 text-white">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 text-emerald-400" size={22} />
            <div>
              <h1 className="text-xl font-bold">Acta de Calificaciones y Cierre por Materia</h1>
              <p className="mt-1 text-xs text-slate-300">
                Cada docente cierra el acta de su asignatura al concluir la semana de segundas oportunidades. Al cerrar el acta, la calificación final se refleja en la boleta del alumno.
              </p>
            </div>
          </div>
          {canManageGrades && (
            <Button onClick={() => { createGrade.reset(); setShowCreate(true); }}>
              <Plus aria-hidden="true" size={16} />
              Asignar materia a alumno
            </Button>
          )}
        </div>

        {/* Control de Cierre por Materia (Docente cierra su acta al terminar segundas) */}
        {managedSubjects.length > 0 && (
          <div className="border-b border-slate-200 bg-slate-50/90 px-6 py-4">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              Control de Actas por Asignatura
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {managedSubjects.map((sub) => {
                const status = sub.closure_status ?? "open";
                const isClosed = status === "closed_final";

                return (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs" key={sub.id}>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{sub.code} — {sub.name}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Estado:{" "}
                        <span className={`font-semibold ${
                          isClosed ? "text-red-700" : status === "second_chance" ? "text-amber-700" : "text-emerald-700"
                        }`}>
                          {isClosed ? "Acta Cerrada (Publicada)" : status === "second_chance" ? "Semana de Segundas" : "Ordinario Abierto"}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {!isClosed && status !== "second_chance" && (
                        <button
                          className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                          disabled={closeSubjectMutation.isPending}
                          onClick={() => closeSubjectMutation.mutate({ subjectId: sub.id, stage: "second_chance" })}
                          type="button"
                        >
                          Pasar a Segundas
                        </button>
                      )}
                      {!isClosed ? (
                        <button
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                          disabled={closeSubjectMutation.isPending}
                          onClick={() => {
                            if (window.confirm(`¿Cerrar definitivamente el acta de ${sub.name}? Las calificaciones finales se publicarán en la boleta de los alumnos.`)) {
                              closeSubjectMutation.mutate({ subjectId: sub.id, stage: "closed_final" });
                            }
                          }}
                          type="button"
                        >
                          <Lock size={13} />
                          Cerrar Acta
                        </button>
                      ) : canManageGrades ? (
                        <button
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          disabled={closeSubjectMutation.isPending}
                          onClick={() => closeSubjectMutation.mutate({ subjectId: sub.id, stage: "open" })}
                          type="button"
                        >
                          <RotateCcw size={13} />
                          Reabrir (Jefatura)
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 size={14} /> Cerrada
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div>
          {gradesQuery.isPending ? (
            <p className="p-6 text-sm text-slate-600">Cargando actas...</p>
          ) : gradesQuery.isError ? (
            <p className="p-6 text-sm text-red-700">{apiErrorMessage(gradesQuery.error)}</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[960px] text-left text-sm">
                  <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Alumno</th>
                      <th className="px-4 py-3 font-semibold">Grupo</th>
                      <th className="px-4 py-3 font-semibold">Materia</th>
                      <th className="px-4 py-3 font-semibold">Unidades Evaluadas</th>
                      <th className="px-4 py-3 font-semibold">Oportunidad</th>
                      <th className="px-4 py-3 font-semibold">Estado / Final</th>
                      <th className="px-5 py-3 text-right font-semibold">Capturar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {grades.map((grade) => {
                      const unitsCount = grade.subject?.units_count ?? 5;
                      const activeUnits = allUnitFields.slice(0, unitsCount);
                      const isClosed = grade.subject?.closure_status === "closed_final" || grade.enrollment?.academic_group?.closure_status === "closed_final";
                      const hasFailedUnit = activeUnits.some((u) => grade[u] !== null && Number(grade[u]) < 70);

                      return (
                        <tr className="hover:bg-slate-50/80" key={grade.id}>
                          <td className="px-5 py-3.5">
                            <span className="block font-semibold text-slate-900">{grade.enrollment?.student?.name}</span>
                            <span className="font-mono text-xs text-slate-500">{grade.enrollment?.student?.student_number}</span>
                          </td>
                          <td className="px-4 py-3.5 font-medium">{grade.enrollment?.academic_group?.name}</td>
                          <td className="px-4 py-3.5">
                            <span className="block font-semibold text-slate-900">{grade.subject?.name}</span>
                            <span className="text-xs text-slate-500">{grade.subject?.code} · {unitsCount} unidades</span>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs">
                            <div className="flex flex-wrap gap-1.5">
                              {activeUnits.map((u, idx) => {
                                const val = grade[u];
                                const num = val !== null ? Math.round(Number(val)) : null;
                                return (
                                  <span
                                    className={`rounded px-2 py-0.5 font-semibold ${
                                      num === null
                                        ? "bg-slate-100 text-slate-400"
                                        : num < 70
                                          ? "bg-red-100 text-red-700"
                                          : "bg-emerald-50 text-emerald-700"
                                    }`}
                                    key={u}
                                  >
                                    U{idx + 1}: {num ?? "—"}
                                  </span>
                                );
                              })}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                            {grade.opportunity ?? "Primera oportunidad"}
                          </td>
                          <td className="px-4 py-3.5 text-xs font-bold">
                            {isClosed && grade.final_grade !== null ? (
                              Number(grade.final_grade) >= 70 ? (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-800">
                                  Final: {Math.round(Number(grade.final_grade))}
                                </span>
                              ) : (
                                <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-red-700">
                                  NA (0)
                                </span>
                              )
                            ) : hasFailedUnit ? (
                              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-800">
                                En recuperación
                              </span>
                            ) : (
                              <span className="text-slate-400">En curso</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              aria-label="Capturar calificaciones"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-100"
                              onClick={() => { updateGrade.reset(); setSelectedGrade(grade); }}
                              type="button"
                            >
                              <Eye aria-hidden="true" size={14} />
                              {isClosed ? "Ver acta" : "Capturar"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {grades.length === 0 && <p className="px-5 py-8 text-center text-sm text-slate-500">No tienes asignaturas o registros asignados.</p>}
              {gradesQuery.data && <PaginationControls meta={gradesQuery.data.meta} onPageChange={setPage} />}
            </>
          )}
        </div>
      </section>

      {showCreate && (
        <Modal onClose={() => setShowCreate(false)} title="Asignar materia a inscripción">
          <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => submitGrade(e, undefined, 5)}>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Alumno inscrito
              <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm" name="enrollment_id" required>
                <option value="">Selecciona un alumno...</option>
                {(enrollmentsQuery.data ?? []).map((enr: { id: number; student?: { name: string; student_number?: string }; academic_group?: { name: string } }) => (
                  <option key={enr.id} value={enr.id}>
                    {enr.student?.student_number ? `[${enr.student.student_number}] ` : ""}{enr.student?.name} — Grupo {enr.academic_group?.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Materia
              <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm" name="subject_id" required>
                <option value="">Selecciona una materia...</option>
                {(subjectsQuery.data ?? []).map((sub: { id: number; code: string; name: string; units_count?: number }) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} — {sub.name} ({sub.units_count ?? 5} unidades)
                  </option>
                ))}
              </select>
            </label>
            {createGrade.isError && <p className="text-sm text-red-700">{apiErrorMessage(createGrade.error)}</p>}
            <div className="flex justify-end">
              <Button disabled={createGrade.isPending} type="submit">{createGrade.isPending ? "Asignando..." : "Crear registro en acta"}</Button>
            </div>
          </form>
        </Modal>
      )}

      {selectedGrade !== null && (
        <Modal onClose={() => setSelectedGrade(null)} title={`Captura de Unidades — ${selectedGrade.subject?.name ?? ""}`}>
          {(() => {
            const unitsCount = selectedGrade.subject?.units_count ?? 5;
            const activeUnits = allUnitFields.slice(0, unitsCount);
            const isClosed = selectedGrade.subject?.closure_status === "closed_final" || selectedGrade.enrollment?.academic_group?.closure_status === "closed_final";

            return (
              <div key={`${selectedGrade.id}-${selectedGrade.updated_at}`}>
                <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
                  <p><strong>Alumno:</strong> {selectedGrade.enrollment?.student?.name} ({selectedGrade.enrollment?.student?.student_number})</p>
                  <p className="mt-1"><strong>Grupo:</strong> {selectedGrade.enrollment?.academic_group?.name} · <strong>Carrera:</strong> {selectedGrade.enrollment?.academic_group?.degree_program?.name}</p>
                </div>

                <form className="mt-5 flex flex-col gap-4" onSubmit={(e) => submitGrade(e, selectedGrade.id, unitsCount)}>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {activeUnits.map((field, idx) => (
                      <label className="flex flex-col gap-1.5 text-sm font-medium" key={field}>
                        Unidad {idx + 1}
                        <input
                          className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-600 disabled:bg-slate-100"
                          defaultValue={selectedGrade[field] !== null ? Math.round(Number(selectedGrade[field])) : ""}
                          disabled={isClosed}
                          max={100}
                          min={0}
                          name={field}
                          placeholder="0 o 70-100"
                          step="1"
                          type="number"
                        />
                      </label>
                    ))}
                  </div>

                  <label className="flex flex-col gap-1.5 text-sm font-medium">
                    Oportunidad de evaluación
                    <select
                      className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-600 disabled:bg-slate-100"
                      defaultValue={selectedGrade.opportunity ?? "Primera oportunidad"}
                      disabled={isClosed}
                      name="opportunity"
                    >
                      <option value="Primera oportunidad">Primera oportunidad (Ordinario)</option>
                      <option value="Segunda oportunidad">Segunda oportunidad (Recuperación)</option>
                    </select>
                  </label>

                  <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm">
                    <span className="text-slate-600">Estado de Acta:</span>
                    <span className="font-bold text-slate-900">
                      {isClosed && selectedGrade.final_grade !== null
                        ? `Cerrada — Final: ${Math.round(Number(selectedGrade.final_grade))}`
                        : "Abierta (Pendiente de cierre por docente)"}
                    </span>
                  </div>

                  {updateGrade.isError && <p className="text-sm text-red-700">{apiErrorMessage(updateGrade.error)}</p>}
                  {updateGrade.isSuccess && <p className="text-sm font-medium text-emerald-700">Evaluación guardada correctamente.</p>}

                  {!isClosed && (
                    <div className="flex justify-end">
                      <Button disabled={updateGrade.isPending} type="submit">
                        {updateGrade.isPending ? "Guardando..." : "Guardar calificaciones"}
                      </Button>
                    </div>
                  )}
                </form>

                {canManageGrades && (
                  <div className="mt-4 flex justify-end border-t border-slate-100 pt-4">
                    <Button
                      disabled={deleteGrade.isPending}
                      onClick={() => {
                        if (window.confirm("¿Eliminar esta materia de la carga del alumno?")) {
                          deleteGrade.mutate(selectedGrade.id);
                        }
                      }}
                      variant="outline"
                    >
                      <Trash2 aria-hidden="true" size={15} />
                      Eliminar de carga
                    </Button>
                  </div>
                )}
              </div>
            );
          })()}
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section aria-modal="true" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" role="dialog">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-indigo-800">{t("brand.name")}</p>
            <h2 className="mt-1 text-lg font-bold">{title}</h2>
          </div>
          <button aria-label="Cerrar" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} type="button">
            <X aria-hidden="true" size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}