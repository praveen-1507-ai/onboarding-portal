"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import {
  toggleTask,
  assignTask,
  uploadDocument,
  verifyDocument,
  rejectDocument,
  allocateAssetToEmployee,
  completeOnboarding,
} from "@/app/(dashboard)/onboarding/actions";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-400";

const roleLabel = { HR: "HR", IT: "IT", MANAGER: "Manager" };
const roleStyles = {
  HR: "border-blue-300 bg-blue-50 text-blue-700",
  IT: "border-purple-300 bg-purple-50 text-purple-700",
  MANAGER: "border-teal-300 bg-teal-50 text-teal-700",
};

const docLabel = {
  PENDING: "Pending review",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
};
const docStyles = {
  PENDING: "border-amber-300 bg-amber-50 text-amber-700",
  VERIFIED: "border-green-300 bg-green-50 text-green-700",
  REJECTED: "border-red-300 bg-red-50 text-red-700",
};

function docBadge(d) {
  if (!d.fileUrl) {
    return {
      label: "Not uploaded",
      cls: "border-slate-300 bg-slate-100 text-slate-600",
    };
  }
  return { label: docLabel[d.status], cls: docStyles[d.status] };
}

export default function OnboardingPanel({
  employee,
  tasks,
  documents,
  allocations,
  availableAssets,
  role,
  isOwnTeam,
  state,
}) {
  const [tab, setTab] = useState("checklist");
  const [busy, setBusy] = useState(false);

  const [showAssign, setShowAssign] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: "",
    assignedRole: "HR",
    dueDate: "",
  });

  const [uploadId, setUploadId] = useState(null);
  const [uploadValue, setUploadValue] = useState("");
  const [rejectId, setRejectId] = useState(null);
  const [rejectValue, setRejectValue] = useState("");

  const [assetId, setAssetId] = useState("");

  const isHR = role === "HR";
  const open = employee.status === "ONBOARDING";
  const canAllocate = open && (role === "HR" || role === "IT");

  function canTick(task) {
    if (!open) return false;
    if (role !== task.assignedRole) return false;
    if (role === "MANAGER" && !isOwnTeam) return false;
    return true;
  }

  async function run(action, message, onDone) {
    setBusy(true);
    try {
      const result = await action();
      if (result?.error) {
        toast.error(result.error);
      } else {
        if (message) toast.success(message);
        onDone?.();
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function handleAssign(e) {
    e.preventDefault();
    run(() => assignTask(employee.id, taskForm), "Task assigned", () => {
      setTaskForm({ title: "", assignedRole: "HR", dueDate: "" });
      setShowAssign(false);
    });
  }

  function handleUpload(e, docId) {
    e.preventDefault();
    run(() => uploadDocument(docId, uploadValue), "Document uploaded", () => {
      setUploadId(null);
      setUploadValue("");
    });
  }

  function handleReject(e, docId) {
    e.preventDefault();
    run(() => rejectDocument(docId, rejectValue), "Document rejected", () => {
      setRejectId(null);
      setRejectValue("");
    });
  }

  function handleAllocate(e) {
    e.preventDefault();
    run(
      () => allocateAssetToEmployee(employee.id, assetId),
      "Asset allocated",
      () => setAssetId("")
    );
  }

  function handleComplete() {
    if (
      !window.confirm(
        `Complete onboarding for ${employee.name}? The employee will become Active.`
      )
    )
      return;
    run(
      () => completeOnboarding(employee.id),
      "Onboarding completed. The employee is now Active."
    );
  }

  const tabs = [
    { key: "checklist", label: `Checklist (${state.doneTasks}/${state.totalTasks})` },
    { key: "documents", label: `Documents (${state.verifiedDocs}/${state.totalDocs})` },
    { key: "assets", label: `Assets (${state.activeAssets})` },
  ];

  const requirements = [
    { label: `All tasks completed (${state.doneTasks}/${state.totalTasks})`, ok: state.checks.tasks },
    { label: `All documents verified (${state.verifiedDocs}/${state.totalDocs})`, ok: state.checks.documents },
    { label: `At least one asset allocated (${state.activeAssets})`, ok: state.checks.assets },
  ];

  return (
    <div className="space-y-6">
      {/* Progress and complete button */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-lg">Onboarding progress</CardTitle>
            <p className="text-sm text-slate-600">
              {state.doneTasks} of {state.totalTasks} tasks done ({state.percent}%)
            </p>
          </div>
          {!open ? (
            <Badge
              variant="outline"
              className="border-green-300 bg-green-50 text-green-700"
            >
              Onboarding completed
            </Badge>
          ) : isHR ? (
            <Button disabled={busy || !state.ready} onClick={handleComplete}>
              Complete Onboarding
            </Button>
          ) : (
            <p className="text-xs text-slate-500">Only HR can complete onboarding</p>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-slate-900 transition-all"
              style={{ width: `${state.percent}%` }}
            />
          </div>
          <ul className="space-y-1 text-sm">
            {requirements.map((r) => (
              <li key={r.label} className="flex items-center gap-2">
                {r.ok ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Circle className="h-4 w-4 text-slate-400" />
                )}
                <span className={r.ok ? "text-slate-900" : "text-slate-500"}>
                  {r.label}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === t.key
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Checklist tab */}
      {tab === "checklist" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Checklist</CardTitle>
            {isHR && open && (
              <Button size="sm" onClick={() => setShowAssign((v) => !v)}>
                {showAssign ? "Close" : "Assign Task"}
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {showAssign && (
              <form
                onSubmit={handleAssign}
                className="grid gap-3 rounded-md border bg-slate-50 p-3 sm:grid-cols-4"
              >
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="task-title">Task title</Label>
                  <Input
                    id="task-title"
                    value={taskForm.title}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, title: e.target.value })
                    }
                    placeholder="e.g. Collect bank details"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="task-role">Assign to</Label>
                  <select
                    id="task-role"
                    className={selectClass}
                    value={taskForm.assignedRole}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, assignedRole: e.target.value })
                    }
                  >
                    <option value="HR">HR</option>
                    <option value="IT">IT</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="task-due">Due date (optional)</Label>
                  <Input
                    id="task-due"
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, dueDate: e.target.value })
                    }
                  />
                </div>
                <div className="flex gap-2 sm:col-span-4">
                  <Button type="submit" disabled={busy}>
                    Add Task
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAssign(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {tasks.length === 0 && (
              <p className="py-4 text-center text-sm text-slate-500">
                No tasks yet.
              </p>
            )}

            <ul className="divide-y">
              {tasks.map((t) => (
                <li key={t.id} className="flex items-start gap-3 py-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4"
                    checked={t.status === "DONE"}
                    disabled={busy || !canTick(t)}
                    title={
                      canTick(t)
                        ? ""
                        : `Only ${roleLabel[t.assignedRole]} can tick this task`
                    }
                    onChange={() => run(() => toggleTask(t.id), "Task updated")}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium ${
                        t.status === "DONE" ? "text-slate-400 line-through" : ""
                      }`}
                    >
                      {t.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {t.dueDate ? `Due ${formatDate(t.dueDate)}` : "No due date"}
                      {t.completedAt ? ` · Done ${formatDate(t.completedAt)}` : ""}
                    </p>
                  </div>
                  <Badge variant="outline" className={roleStyles[t.assignedRole]}>
                    {roleLabel[t.assignedRole]}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Documents tab */}
      {tab === "documents" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Documents</CardTitle>
            {!isHR && (
              <p className="text-xs text-slate-500">
                Only HR can upload and verify documents.
              </p>
            )}
          </CardHeader>
          <CardContent>
            {documents.length === 0 && (
              <p className="py-4 text-center text-sm text-slate-500">
                No documents yet.
              </p>
            )}
            <ul className="divide-y">
              {documents.map((d) => {
                const uploaded = Boolean(d.fileUrl);
                const badge = docBadge(d);
                return (
                  <li key={d.id} className="space-y-2 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{d.type}</p>
                        <p className="break-all text-xs text-slate-500">
                          {uploaded ? d.fileUrl : "Not uploaded yet"}
                        </p>
                        {d.status === "REJECTED" && d.remarks && (
                          <p className="text-xs text-red-600">
                            Rejected: {d.remarks}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={badge.cls}>
                          {badge.label}
                        </Badge>
                        {isHR && open && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={() => {
                                setRejectId(null);
                                setUploadId(d.id);
                                setUploadValue("");
                              }}
                            >
                              {uploaded ? "Re-upload" : "Upload"}
                            </Button>
                            <Button
                              size="sm"
                              disabled={busy || !uploaded || d.status === "VERIFIED"}
                              onClick={() =>
                                run(() => verifyDocument(d.id), "Document verified")
                              }
                            >
                              Verify
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busy || !uploaded || d.status === "REJECTED"}
                              onClick={() => {
                                setUploadId(null);
                                setRejectId(d.id);
                                setRejectValue("");
                              }}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    {uploadId === d.id && (
                      <form
                        onSubmit={(e) => handleUpload(e, d.id)}
                        className="flex flex-wrap gap-2 rounded-md border bg-slate-50 p-3"
                      >
                        <Input
                          className="min-w-[200px] flex-1"
                          value={uploadValue}
                          onChange={(e) => setUploadValue(e.target.value)}
                          placeholder="File name or link, e.g. aadhaar-card.pdf"
                        />
                        <Button type="submit" disabled={busy}>
                          Save
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setUploadId(null)}
                        >
                          Cancel
                        </Button>
                      </form>
                    )}

                    {rejectId === d.id && (
                      <form
                        onSubmit={(e) => handleReject(e, d.id)}
                        className="flex flex-wrap gap-2 rounded-md border bg-slate-50 p-3"
                      >
                        <Input
                          className="min-w-[200px] flex-1"
                          value={rejectValue}
                          onChange={(e) => setRejectValue(e.target.value)}
                          placeholder="Reason for rejection"
                        />
                        <Button type="submit" disabled={busy}>
                          Confirm Reject
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setRejectId(null)}
                        >
                          Cancel
                        </Button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Assets tab */}
      {tab === "assets" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Assets</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {canAllocate && (
              <div className="space-y-2">
                <form
                  onSubmit={handleAllocate}
                  className="flex flex-wrap gap-2 rounded-md border bg-slate-50 p-3"
                >
                  <select
                    className={`${selectClass} sm:max-w-xs`}
                    value={assetId}
                    onChange={(e) => setAssetId(e.target.value)}
                  >
                    <option value="">Select an available asset</option>
                    {availableAssets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.type} - {a.serialNo}
                      </option>
                    ))}
                  </select>
                  <Button type="submit" disabled={busy || !assetId}>
                    Allocate
                  </Button>
                </form>
                {availableAssets.length === 0 && (
                  <p className="text-xs text-slate-500">
                    No assets are available right now.
                  </p>
                )}
              </div>
            )}

            {allocations.length === 0 && (
              <p className="py-4 text-center text-sm text-slate-500">
                No assets allocated yet.
              </p>
            )}

            <ul className="divide-y">
              {allocations.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{a.assetType}</p>
                    <p className="text-xs text-slate-500">
                      Serial {a.serialNo} · Allocated {formatDate(a.allocatedOn)}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      a.returnedOn
                        ? "border-slate-300 bg-slate-100 text-slate-600"
                        : "border-green-300 bg-green-50 text-green-700"
                    }
                  >
                    {a.returnedOn ? `Returned ${formatDate(a.returnedOn)}` : "Allocated"}
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}