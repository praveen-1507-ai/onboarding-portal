"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  addDepartment,
  addDesignation,
  deleteDepartment,
  deleteDesignation,
} from "@/app/(dashboard)/departments/actions";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-400";

export default function DepartmentsManager({ departments }) {
  const [deptName, setDeptName] = useState("");
  const [desigName, setDesigName] = useState("");
  const [desigDept, setDesigDept] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action, successMessage, onDone) {
    setBusy(true);
    try {
      const result = await action();
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success(successMessage);
        onDone?.();
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function handleAddDepartment(e) {
    e.preventDefault();
    run(() => addDepartment(deptName), "Department added", () => setDeptName(""));
  }

  function handleAddDesignation(e) {
    e.preventDefault();
    run(
      () => addDesignation(desigDept, desigName),
      "Designation added",
      () => setDesigName("")
    );
  }

  function handleDeleteDepartment(d) {
    if (!window.confirm(`Delete "${d.name}" and its designations?`)) return;
    run(() => deleteDepartment(d.id), "Department deleted");
  }

  function handleDeleteDesignation(x) {
    if (!window.confirm(`Delete designation "${x.name}"?`)) return;
    run(() => deleteDesignation(x.id), "Designation deleted");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Departments &amp; Designations</h1>
        <p className="text-sm text-slate-600">
          Manage the departments and job titles used when adding employees.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Department</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddDepartment} className="flex gap-2">
              <Input
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                placeholder="e.g. Legal"
              />
              <Button type="submit" disabled={busy}>
                Add
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Designation</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddDesignation} className="space-y-2">
              <select
                className={selectClass}
                value={desigDept}
                onChange={(e) => setDesigDept(e.target.value)}
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <Input
                  value={desigName}
                  onChange={(e) => setDesigName(e.target.value)}
                  placeholder="e.g. Legal Associate"
                />
                <Button type="submit" disabled={busy}>
                  Add
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {departments.length === 0 && (
        <p className="py-8 text-center text-slate-500">No departments yet.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {departments.map((d) => (
          <Card key={d.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">{d.name}</CardTitle>
                <Badge variant="outline">
                  {d.employeeCount} employee{d.employeeCount === 1 ? "" : "s"}
                </Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => handleDeleteDepartment(d)}
                aria-label={`Delete ${d.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {d.designations.length === 0 ? (
                <p className="text-sm text-slate-500">No designations yet.</p>
              ) : (
                <ul className="divide-y">
                  {d.designations.map((x) => (
                    <li
                      key={x.id}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <span>
                        {x.name}
                        <span className="ml-2 text-xs text-slate-500">
                          ({x.employeeCount})
                        </span>
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => handleDeleteDesignation(x)}
                        aria-label={`Delete ${x.name}`}
                      >
                        <Trash2 className="h-4 w-4 text-slate-500" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}