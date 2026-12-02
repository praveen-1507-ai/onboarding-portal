"use client";

import { Fragment, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ASSET_TYPES } from "@/lib/assets";
import { formatDate } from "@/lib/format";
import {
  addAsset,
  allocateAsset,
  markAssetReturned,
} from "@/app/(dashboard)/assets/actions";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-400";

const statusStyles = {
  AVAILABLE: "border-green-300 bg-green-50 text-green-700",
  ALLOCATED: "border-amber-300 bg-amber-50 text-amber-700",
};
const statusLabel = { AVAILABLE: "Available", ALLOCATED: "Allocated" };

export default function AssetsInventory({ assets, employees }) {
  const [busy, setBusy] = useState(false);

  const [showAdd, setShowAdd] = useState(false);
  const [newAsset, setNewAsset] = useState({ type: "Laptop", serialNo: "" });

  const [allocateId, setAllocateId] = useState(null);
  const [allocForm, setAllocForm] = useState({ employeeId: "", date: "" });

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

  function handleAdd(e) {
    e.preventDefault();
    run(() => addAsset(newAsset), "Asset added", () => {
      setNewAsset({ type: "Laptop", serialNo: "" });
      setShowAdd(false);
    });
  }

  function openAllocate(assetId) {
    setAllocateId(assetId);
    setAllocForm({
      employeeId: "",
      date: new Date().toLocaleDateString("en-CA"),
    });
  }

  function handleAllocate(e, assetId) {
    e.preventDefault();
    run(
      () => allocateAsset(assetId, allocForm.employeeId, allocForm.date),
      "Asset allocated",
      () => setAllocateId(null)
    );
  }

  function handleReturn(asset) {
    if (
      !window.confirm(
        `Mark ${asset.type} ${asset.serialNo} as returned by ${asset.assignedTo}?`
      )
    )
      return;
    run(() => markAssetReturned(asset.id), "Asset marked as returned");
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setShowAdd((v) => !v)}>
          {showAdd ? "Close" : "+ Add Asset"}
        </Button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="flex flex-wrap items-end gap-3 rounded-md border bg-slate-50 p-4"
        >
          <div className="w-full space-y-1 sm:w-48">
            <Label htmlFor="asset-type">Asset type</Label>
            <select
              id="asset-type"
              className={selectClass}
              value={newAsset.type}
              onChange={(e) => setNewAsset({ ...newAsset, type: e.target.value })}
            >
              {ASSET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full space-y-1 sm:w-64">
            <Label htmlFor="asset-serial">Serial number</Label>
            <Input
              id="asset-serial"
              value={newAsset.serialNo}
              onChange={(e) =>
                setNewAsset({ ...newAsset, serialNo: e.target.value })
              }
              placeholder="e.g. LAP-1006"
            />
          </div>
          <Button type="submit" disabled={busy}>
            Save Asset
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowAdd(false)}
          >
            Cancel
          </Button>
        </form>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Serial No</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assigned To</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assets.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-slate-500">
                    No assets found.
                  </TableCell>
                </TableRow>
              )}
              {assets.map((a) => (
                <Fragment key={a.id}>
                  <TableRow>
                    <TableCell className="font-medium">{a.type}</TableCell>
                    <TableCell>{a.serialNo}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusStyles[a.status]}>
                        {statusLabel[a.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {a.assignedTo ? (
                        <div>
                          <p className="text-sm">{a.assignedTo}</p>
                          <p className="text-xs text-slate-500">
                            Since {formatDate(a.since)}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {a.status === "AVAILABLE" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() =>
                            allocateId === a.id
                              ? setAllocateId(null)
                              : openAllocate(a.id)
                          }
                        >
                          Allocate
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => handleReturn(a)}
                        >
                          Mark Returned
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>

                  {allocateId === a.id && (
                    <TableRow>
                      <TableCell colSpan={5} className="bg-slate-50">
                        <form
                          onSubmit={(e) => handleAllocate(e, a.id)}
                          className="flex flex-wrap items-end gap-3"
                        >
                          <div className="w-full space-y-1 sm:w-72">
                            <Label htmlFor={`emp-${a.id}`}>Employee</Label>
                            <select
                              id={`emp-${a.id}`}
                              className={selectClass}
                              value={allocForm.employeeId}
                              onChange={(e) =>
                                setAllocForm({
                                  ...allocForm,
                                  employeeId: e.target.value,
                                })
                              }
                            >
                              <option value="">Select employee</option>
                              {employees.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                  {emp.name} ({emp.department})
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="w-full space-y-1 sm:w-44">
                            <Label htmlFor={`date-${a.id}`}>Allocation date</Label>
                            <Input
                              id={`date-${a.id}`}
                              type="date"
                              max={new Date().toLocaleDateString("en-CA")}
                              value={allocForm.date}
                              onChange={(e) =>
                                setAllocForm({ ...allocForm, date: e.target.value })
                              }
                            />
                          </div>
                          <Button type="submit" disabled={busy}>
                            Confirm Allocate
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setAllocateId(null)}
                          >
                            Cancel
                          </Button>
                        </form>
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}