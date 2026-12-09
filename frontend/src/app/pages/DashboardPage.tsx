import { useState } from "react";
import { Award, BookOpen, CheckCircle2, GraduationCap, Mail, ShieldCheck, UserCheck, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { gradesApi } from "../../api/gradesApi";
import { academicGroupsApi } from "../../api/academicGroupsApi";
import { degreeProgramsApi } from "../../api/degreeProgramsApi";

const allUnitFields = ["u1", "u2", "u3", "u4", "u5", "u6", "u7", "u8", "u9"] as const;

export function DashboardPage() {
  const { user } = useAuth();

  if (user?.role?.name === "Student") {
    return <StudentHomePortal />;
  }

  return <StaffExecutiveDashboard />;
}

function StudentHomePortal() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"bienvenido" | "calificaciones" | "carga">("calificaciones");

  const gradesQuery = useQuery({
    queryKey: ["grades", "student-portal-home"],
    queryFn: () => gradesApi.list({ page: 1, per_page: 50 }),
  });

  const grades = gradesQuery.data?.data ?? [];
  const firstGroup = grades[0]?.enrollment?.academic_group;
  const programName = firstGroup?.degree_program?.name ?? "Ingeniería en Tecnologías de la Información y Comunicaciones";
  const semester = firstGroup?.semester ?? "9";
  const totalCredits = grades.reduce((acc, g) => acc + (g.subject?.credits ?? 0), 0);

  const initials = (user?.name ?? "AL")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        <div className="flex items-center justify-between bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck aria-hidden="true" className="text-emerald-400" size={18} />
            <h2 className="text-sm font-semibold tracking-wide">Información Personal del Estudiante</h2>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
            Periodo 2026 · En Curso
          </span>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-[240px_1fr] md:items-center">
          <div className="flex flex-col items-center rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 text-center">
            <div className="flex size-24 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-700 to-slate-900 text-2xl font-bold tracking-wider text-white shadow-md">
              {initials}
            </div>
            <p className="mt-3.5 text-sm font-bold uppercase tracking-tight text-slate-900">
              {user?.name}
            </p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-slate-200/80 px-3 py-1 text-[11px] font-medium text-slate-700">
              <Mail aria-hidden="true" size={12} />
              <span className="truncate max-w-[185px]">{user?.email}</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
              <p className="text-xs font-medium text-slate-500">Número de Control</p>
              <p className="mt-1 font-mono text-base font-bold text-slate-900">{user?.student_number ?? "20260001"}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
              <p className="text-xs font-medium text-slate-500">Estatus Académico</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <CheckCircle2 aria-hidden="true" size={16} />
                INSCRITO · Semestre {semester}
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 sm:col-span-2">
              <p className="text-xs font-medium text-slate-500">Carrera / Programa Educativo</p>
              <p className="mt-1 text-sm font-bold uppercase text-slate-900">{programName}</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
              <p className="text-xs font-medium text-slate-500">Especialidad</p>
              <p className="mt-1 text-sm font-bold text-slate-900">INGENIERÍA DE DATOS Y SEGURIDAD</p>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5">
              <p className="text-xs font-medium text-slate-500">Promedio General Acumulado</p>
              <p className="mt-1 flex items-center gap-1.5 text-base font-bold text-indigo-800">
                <Award aria-hidden="true" size={17} />
                85.53
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        <div className="flex border-b border-slate-200 bg-slate-50/80 px-6 pt-3">
          {[
            { id: "bienvenido", label: "Bienvenido" },
            { id: "calificaciones", label: "Calificaciones" },
            { id: "carga", label: "Carga" },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                className={`-mb-px rounded-t-xl border px-5 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? "border-slate-200 border-b-white bg-white text-indigo-800 shadow-xs"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                type="button"
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {gradesQuery.isPending ? (
            <p className="py-8 text-center text-sm text-slate-500">Cargando expediente académico...</p>
          ) : activeTab === "bienvenido" ? (
            <div className="space-y-4 text-sm text-slate-700">
              <h3 className="text-base font-bold text-slate-900">Bienvenido(a) al Portal Escolar, {user?.name}</h3>
              <p>
                Consulta el avance parcial por unidad de tus asignaturas inscritas en el grupo <strong>{firstGroup?.name ?? "TIC-901"}</strong>.
              </p>
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs leading-relaxed text-indigo-950">
                <p className="font-bold">Lineamientos Oficiales de Evaluación:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>La calificación mínima aprobatoria por unidad es de <strong>70 puntos</strong>.</li>
                  <li>Cualquier evaluación menor a 70 puntos se asienta automáticamente como <strong>0 (No Acreditada)</strong>.</li>
                  <li>La columna <strong>Calificación</strong> permanece vacía mientras el semestre esté en curso y solo se publica al cierre definitivo de actas.</li>
                </ul>
              </div>
            </div>
          ) : activeTab === "calificaciones" ? (
            <div className="space-y-3">
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[940px] border-collapse text-center text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="border-r border-slate-700 px-3 py-2.5 font-semibold">Semestre</th>
                      <th className="border-r border-slate-700 px-4 py-2.5 text-left font-semibold">Nombre</th>
                      <th className="border-r border-slate-700 px-3 py-2.5 font-semibold">Créditos</th>
                      <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold">Unidad 1</th>
                      <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold">Unidad 2</th>
                      <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold">Unidad 3</th>
                      <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold">Unidad 4</th>
                      <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold">Unidad 5</th>
                      <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold">Unidad 6</th>
                      <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold">Unidad 7</th>
                      <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold">Unidad 8</th>
                      <th className="border-r border-slate-700 px-2.5 py-2.5 font-semibold">Unidad 9</th>
                      <th className="px-3 py-2.5 font-semibold">Calificación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {grades.map((grade) => {
                      const unitsCount = grade.subject?.units_count ?? 4;
                      const isActClosed = grade.enrollment?.academic_group?.closure_status === "closed_final";

                      return (
                        <tr className="transition-colors hover:bg-slate-50" key={grade.id}>
                          <td className="border-r border-slate-200 px-3 py-2.5 font-medium text-slate-700">
                            {grade.enrollment?.academic_group?.semester ?? semester}
                          </td>
                          <td className="border-r border-slate-200 px-4 py-2.5 text-left font-semibold text-slate-900">
                            {grade.subject?.name ?? `Materia #${grade.subject_id}`}
                          </td>
                          <td className="border-r border-slate-200 px-3 py-2.5 text-slate-700">
                            {grade.subject?.credits ?? 5}
                          </td>
                          {allUnitFields.map((field, idx) => {
                            const raw = grade[field];
                            const isActiveUnit = idx < unitsCount;
                            const value = raw !== null && raw !== undefined ? Math.round(Number(raw)) : "";
                            const isFailed = value !== "" && Number(value) < 70;

                            return (
                              <td
                                className={`border-r border-slate-200 px-2.5 py-2.5 font-mono ${
                                  !isActiveUnit
                                    ? "bg-slate-50/70"
                                    : isFailed
                                      ? "bg-red-50 font-bold text-red-700"
                                      : "font-medium text-slate-900"
                                }`}
                                key={field}
                              >
                                {value}
                              </td>
                            );
                          })}
                          <td className="px-3 py-2.5 font-mono font-bold text-indigo-800">
                            {isActClosed && grade.final_grade !== null ? Math.round(Number(grade.final_grade)) : ""}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="text-right text-[11px] text-slate-500">
                * La columna <strong>Calificación</strong> se reflejará automáticamente al cierre oficial de actas del periodo.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Grupo asignado: <strong className="text-slate-900">{firstGroup?.name ?? "TIC-901"}</strong></span>
                <span>Total de créditos inscritos: <strong className="text-slate-900">{totalCredits}</strong></span>
              </div>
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
                      <tr className="hover:bg-slate-50" key={g.id}>
                        <td className="border-r border-slate-200 px-3 py-2.5 font-mono text-slate-700">{g.subject?.code ?? "—"}</td>
                        <td className="border-r border-slate-200 px-4 py-2.5 font-semibold text-slate-900">{g.subject?.name ?? "—"}</td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-center">{g.subject?.credits ?? 5}</td>
                        <td className="border-r border-slate-200 px-3 py-2.5 text-center">{g.subject?.units_count ?? 4}</td>
                        <td className="border-r border-slate-200 px-4 py-2.5">{g.subject?.teacher?.name ?? g.enrollment?.academic_group?.teacher?.name ?? "Por asignar"}</td>
                        <td className="px-3 py-2.5 text-center">{g.opportunity ?? "Primera oportunidad"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StaffExecutiveDashboard() {
  const { user } = useAuth();
  const isManager = user?.role?.name === "Administrator" || user?.role?.name === "Department Head";
  const isTeacher = user?.role?.name === "Teacher";

  const gradesQuery = useQuery({
    queryKey: ["dashboard-staff-grades"],
    queryFn: () => gradesApi.list({ page: 1, per_page: 50 }),
  });

  const groupsQuery = useQuery({
    queryKey: ["dashboard-groups"],
    queryFn: () => academicGroupsApi.list({ page: 1, per_page: 20 }),
    enabled: isManager,
  });

  const programsQuery = useQuery({
    queryKey: ["dashboard-programs"],
    queryFn: degreeProgramsApi.list,
  });

  const grades = gradesQuery.data?.data ?? [];
  const groups = groupsQuery.data?.data ?? [];
  const uniqueSubjects = Array.from(new Map(grades.filter((g) => g.subject).map((g) => [g.subject!.id, g.subject!])).values());

  return (
    <div className="space-y-6">
      {/* Banner Institucional Unificado */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-5 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              {isTeacher ? "Portal Docente · Control de Actas" : "Gestión Académica Institucional"}
            </p>
            <h1 className="mt-1 text-xl font-bold">{user?.name}</h1>
            <p className="mt-0.5 text-xs text-slate-300">{user?.email}</p>
          </div>
          <Link
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
            to="/grades"
          >
            <GraduationCap size={16} />
            Ir a Sábana de Calificaciones →
          </Link>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-800">
              <BookOpen size={20} />
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Asignadas</span>
          </div>
          <p className="mt-4 text-xs font-medium text-slate-500">
            {isTeacher ? "Materias Impartidas (Periodo 2026)" : "Grupos Académicos Activos"}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {isTeacher ? uniqueSubjects.length : groups.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Users size={20} />
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">Actas</span>
          </div>
          <p className="mt-4 text-xs font-medium text-slate-500">Registros en Sábana</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{grades.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <UserCheck size={20} />
            </span>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">Reglamento</span>
          </div>
          <p className="mt-4 text-xs font-medium text-slate-500">Escala Aprobatoria</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Mínimo 70 pts (&lt;70 = 0 NA)</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {isTeacher ? "Mis Asignaturas Asignadas" : "Grupos Académicos por Carrera"}
            </h2>
            <p className="text-xs text-slate-500">
              {isTeacher ? "Solo tienes acceso a las materias donde eres docente titular." : "Visibilidad filtrada por programa educativo."}
            </p>
          </div>
          {isManager && (
            <Link className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800" to="/groups">
              Administrar grupos y cierres
            </Link>
          )}
        </div>
        <div className="overflow-x-auto">
          {isTeacher ? (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-xs uppercase tracking-wider text-white">
                <tr>
                  <th className="px-6 py-3 font-semibold">Clave</th>
                  <th className="px-6 py-3 font-semibold">Asignatura</th>
                  <th className="px-6 py-3 font-semibold">Créditos</th>
                  <th className="px-6 py-3 font-semibold">Unidades</th>
                  <th className="px-6 py-3 text-right font-semibold">Evaluación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {uniqueSubjects.map((sub) => (
                  <tr key={sub.id}>
                    <td className="px-6 py-3.5 font-mono text-xs">{sub.code}</td>
                    <td className="px-6 py-3.5 font-bold text-slate-900">{sub.name}</td>
                    <td className="px-6 py-3.5">{sub.credits}</td>
                    <td className="px-6 py-3.5">{sub.units_count ?? 4}</td>
                    <td className="px-6 py-3.5 text-right">
                      <Link className="font-semibold text-indigo-800 hover:underline" to="/grades">
                        Capturar unidades →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900 text-xs uppercase tracking-wider text-white">
                <tr>
                  <th className="px-6 py-3 font-semibold">Grupo</th>
                  <th className="px-6 py-3 font-semibold">Carrera</th>
                  <th className="px-6 py-3 font-semibold">Coordinador Grupo</th>
                  <th className="px-6 py-3 font-semibold">Periodo</th>
                  <th className="px-6 py-3 font-semibold">Semestre</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groups.map((g: { id: number; name: string; degree_program_id: number; academic_year: string; semester: string; degree_program?: { name: string }; teacher?: { name: string } }) => (
                  <tr key={g.id}>
                    <td className="px-6 py-3.5 font-bold text-slate-900">{g.name}</td>
                    <td className="px-6 py-3.5">{g.degree_program?.name ?? programsQuery.data?.find((p) => p.id === g.degree_program_id)?.name ?? "—"}</td>
                    <td className="px-6 py-3.5">{g.teacher?.name ?? "Sin asignar"}</td>
                    <td className="px-6 py-3.5">{g.academic_year}</td>
                    <td className="px-6 py-3.5">{g.semester}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}