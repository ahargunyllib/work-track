import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

export const Filters = () => {
  return (
    <div className="flex gap-4">
      <Select>
        <SelectTrigger className="w-50">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="2026-02">February 2026</SelectItem>
          <SelectItem value="2026-01">January 2026</SelectItem>
          <SelectItem value="2025-12">December 2025</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger className="w-50">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Employees</SelectItem>
          <SelectItem value="alice">Alice Johnson</SelectItem>
          <SelectItem value="bob">Bob Smith</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};
