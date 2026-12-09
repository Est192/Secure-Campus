import { useDeferredValue, useState, type FormEvent, type ReactNode } from "react";
import { Eye, Lock, Plus, Search, Trash2, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { PaginationControls } from "../../components/data-display/PaginationControls";
import { Button } from "../../components/ui/button";
import { academicGroupsApi } from "../../api/academicGroupsApi";
import { degreeProgramsApi } from "../../api/degreeProgramsApi";
import { apiClient } from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { apiErrorMessage } from "../../lib/apiErrorMessage";
import type { AcademicGroup, AcademicGroupInput } from "../../types/AcademicGroup";

type EnrichedGroup = AcademicGroup & {
  closure_status?: string;
  degree_program?: { id: number; name: string; code: string };
  teacher?: { id: number; name: string };
};

export function AcademicGroupsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canManageGroups = user?.role?.name === "Administrator" || user?.role?.name === "Department Head";
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const deferredSearch = useDeferredValue(search.trim());

  const groupsQuery = useQuery({
    queryKey: ["academic-groups", page, deferredSearch],
    queryFn: () => academicGroupsApi.list({ page, per_page: 15, search: deferredSearch || undefined }),
  });
  const programsQuery = useQuery({
    queryKey: ["degree-programs"],
    queryFn: degreeProgramsApi.list,
  });
  const teachersQuery = useQuery({
    queryKey: ["teachers-select"],
    queryFn: async () => {
      const res = await apiClient.get("/users", { params: { per_page: 100 } });
      return (res.data.data ?? []).filter((u: { role?: { name: string } }) => u.role?.name === "Teacher");
    },
    enabled: canManageGroups,
  });
  const detailQuery = useQuery({
    queryKey: ["academic-group", selectedId],
    queryFn: () => academicGroupsApi.getById(selectedId!),
    enabled: selectedId !== null,
  });

  const createGroup = useMutation({
    mutationFn: academicGroupsApi.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["academic-groups"] });
      setShowCreate(false);
      setPage(1);
    },
  });
  const updateGroup = useMutation({
    mutationFn: (input: { id: number; group: AcademicGroupInput }) => academicGroupsApi.update(input.id, input.group),
    onSuccess: async (_group, input) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["academic-groups"] }),
        queryClient.invalidateQueries({ queryKey: ["academic-group", input.id] }),
      ]);
    },
  });
  const closeGroup = useMutation({
    mutationFn: async (input: { id: number; stage: "closed_regular" | "closed_final" }) => {
      return (await apiClient.post(`/academic-groups/${input.id}/close`, { stage: input.stage })).data;
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["academic-groups"] }),
        queryClient.invalidateQueries({ queryKey: ["academic-group", selectedId] }),
        queryClient.invalidateQueries({ queryKey: ["grades"] }),
      ]);
    },
  });
  const deleteGroup = useMutation({
    mutationFn: academicGroupsApi.remove,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["academic-groups"] });
      setSelectedId(null);
    },
  });

  function readGroupForm(event: FormEvent<HTMLFormElement>): AcademicGroupInput {
    const form = new FormData(event.currentTarget);
    const teacherId = String(form.get("teacher_id") ?? "").trim();
    return {
      name: String(form.get("name")).trim(),
      degree_program_id: Number(form.get("degree_program_id")),
      teacher_id: teacherId ? Number(teacherId) : null,
      academic_year: String(form.get("academic_year")).trim(),
      semester: String(form.get("semester")).trim(),
    };
  }

  const groups = (groupsQuery.data?.data ?? []) as EnrichedGroup[];
  const availablePrograms = (programsQuery.data ?? []).filter((p) =>
    user?.role?.name === "Department Head" ? p.id === user.degree_program_id : true
  );

  return (
    <>
      <section className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1 text-sm font-medium text-blue-700">{t("brand.name")}</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">Grupos Académicos</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Gestión de grupos escolares por carrera, docentes titulares y cierre oficial de actas.
          </p>
        </div>
        {canManageGroups && (
          <Button className="w-fit" onClick={() => { createGroup.reset(); setShowCreate(true); }}>
            <Plus aria-hidden="true" size={16} />
            Crear grupo académico
          </Button>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-bold">Listado de grupos</h2>
          <label className="relative w-full sm:max-w-sm">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              aria-label="Buscar grupos"
              className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder="Buscar por clave de grupo..."
              value={search}
            />
          </label>
        </div>
        {groupsQuery.isPending ? (
          <p className="p-6 text-sm text-slate-600">Cargando grupos...</p>
        ) : groupsQuery.isError ? (
          <p className="p-6 text-sm text-red-700">{apiErrorMessage(groupsQuery.error)}</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Grupo</th>
                    <th className="px-5 py-3 font-semibold">Carrera</th>
                    <th className="px-5 py-3 font-semibold">Docente Titular</th>
                    <th className="px-5 py-3 font-semibold">Periodo / Sem.</th>
                    <th className="px-5 py-3 font-semibold">Estado Acta</th>
                    <th className="px-5 py-3 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {groups.map((group) => (
                    <tr key={group.id}>
                      <td className="px-5 py-4 font-semibold">{group.name}</td>
                      <td className="px-5 py-4">{group.degree_program?.name ?? programsQuery.data?.find((p) => p.id === group.degree_program_id)?.name ?? "—"}</td>
                      <td className="px-5 py-4">{group.teacher?.name ?? "Sin asignar"}</td>
                      <td className="px-5 py-4">{group.academic_year} · Sem. {group.semester}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          group.closure_status === "closed_final"
                            ? "bg-red-100 text-red-700"
                            : group.closure_status === "closed_regular"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-700"
                        }`}>
                          {group.closure_status === "closed_final" ? "Cerrado definitivo" : group.closure_status === "closed_regular" ? "2da Oportunidad" : "Abierto"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button aria-label="Ver grupo" className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" onClick={() => setSelectedId(group.id)} type="button">
                          <Eye aria-hidden="true" size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {groups.length === 0 && <p className="px-5 py-8 text-center text-sm text-slate-500">No hay grupos académicos en tu programa.</p>}
            {groupsQuery.data && <PaginationControls meta={groupsQuery.data.meta} onPageChange={setPage} />}
          </>
        )}
      </section>

      {showCreate && (
        <GroupModal onClose={() => setShowCreate(false)} title="Crear grupo académico">
          <GroupForm
            error={createGroup.isError ? apiErrorMessage(createGroup.error) : ""}
            isPending={createGroup.isPending}
            onSubmit={(e) => { e.preventDefault(); createGroup.mutate(readGroupForm(e)); }}
            programs={availablePrograms}
            submitLabel="Crear grupo"
            teachers={teachersQuery.data ?? []}
          />
        </GroupModal>
      )}
      {selectedId !== null && (
        <GroupModal onClose={() => setSelectedId(null)} title="Detalles y Control del Grupo">
          {detailQuery.isPending ? <p className="mt-5 text-sm text-slate-600">Cargando detalles...</p>
            : detailQuery.isError ? <p className="mt-5 text-sm text-red-700">{apiErrorMessage(detailQuery.error)}</p>
              : detailQuery.data && (
                <>
                  {canManageGroups ? (
                    <GroupForm
                      error={updateGroup.isError ? apiErrorMessage(updateGroup.error) : ""}
                      group={detailQuery.data}
                      isPending={updateGroup.isPending}
                      onSubmit={(e) => { e.preventDefault(); updateGroup.mutate({ id: selectedId, group: readGroupForm(e) }); }}
                      programs={availablePrograms}
                      submitLabel="Guardar cambios"
                      teachers={teachersQuery.data ?? []}
                    />
                  ) : null}

                  {canManageGroups && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Control de Cierre de Actas</p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          disabled={closeGroup.isPending}
                          onClick={() => closeGroup.mutate({ id: selectedId, stage: "closed_regular" })}
                          type="button"
                          variant="outline"
                        >
                          <Lock aria-hidden="true" size={14} />
                          Cerrar Ordinario (Habilitar 2da Op.)
                        </Button>
                        <Button
                          disabled={closeGroup.isPending}
                          onClick={() => {
                            if (window.confirm("¿Cerrar definitivamente el acta? Ya no se podrán editar calificaciones.")) {
                              closeGroup.mutate({ id: selectedId, stage: "closed_final" });
                            }
                          }}
                          type="button"
                          variant="outline"
                        >
                          <Lock aria-hidden="true" size={14} />
                          Cierre Definitivo de Acta
                        </Button>
                        <Button
                          disabled={deleteGroup.isPending}
                          onClick={() => { if (window.confirm(`¿Eliminar el grupo "${detailQuery.data?.name}"?`)) deleteGroup.mutate(selectedId); }}
                          type="button"
                          variant="outline"
                        >
                          <Trash2 aria-hidden="true" size={14} />
                          Eliminar grupo
                        </Button>
                      </div>
                      {closeGroup.isSuccess && <p className="mt-2 text-xs font-medium text-emerald-700">Estado de acta actualizado.</p>}
                    </div>
                  )}
                </>
              )}
        </GroupModal>
      )}
    </>
  );
}

function GroupForm({
  group, programs, teachers, error, isPending, onSubmit, submitLabel,
}: {
  group?: AcademicGroup;
  programs: { id: number; name: string }[];
  teachers: { id: number; name: string; employee_number?: string }[];
  error: string;
  isPending: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
}) {
  return (
    <form className="mt-5 flex flex-col gap-4" onSubmit={onSubmit}>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Nombre del grupo (ej. TIC-901)
        <input className="h-10 rounded-lg border border-slate-200 px-3 text-sm" defaultValue={group?.name} name="name" required type="text" />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Carrera
        <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm" defaultValue={group?.degree_program_id ?? ""} name="degree_program_id" required>
          <option value="">Selecciona una carrera</option>
          {programs.map((program) => <option key={program.id} value={program.id}>{program.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Docente Titular
        <select className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm" defaultValue={group?.teacher_id ?? ""} name="teacher_id">
          <option value="">Sin docente asignado</option>
          {teachers.map((teacher) => (
            <option key={teacher.id} value={teacher.id}>
              {teacher.employee_number ? `[${teacher.employee_number}] ` : ""}{teacher.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Año académico (ej. 2026)
          <input className="h-10 rounded-lg border border-slate-200 px-3 text-sm" defaultValue={group?.academic_year ?? "2026"} name="academic_year" required type="text" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Semestre (ej. 9)
          <input className="h-10 rounded-lg border border-slate-200 px-3 text-sm" defaultValue={group?.semester ?? "9"} name="semester" required type="text" />
        </label>
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <div className="flex justify-end"><Button disabled={isPending} type="submit">{isPending ? "Guardando..." : submitLabel}</Button></div>
    </form>
  );
}

function GroupModal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useTranslation();
  return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section aria-modal="true" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" role="dialog"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-medium text-blue-700">{t("brand.name")}</p><h2 className="mt-1 text-lg font-bold">{title}</h2></div><button aria-label="Cerrar" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} type="button"><X aria-hidden="true" size={18} /></button></div>{children}</section></div>;
}