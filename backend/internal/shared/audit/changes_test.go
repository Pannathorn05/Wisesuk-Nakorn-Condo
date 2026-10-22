package audit_test

import (
	"testing"

	"backend/internal/shared/audit"
)

func TestChangesKeepsOnlyChangedFields(t *testing.T) {
	price, same := 100.0, 100.0
	got := audit.Changes(
		map[string]any{"name": "เดิม", "floor": 1, "size": &price, "note": nil},
		map[string]any{"name": "ใหม่", "floor": 1, "size": &same, "note": nil, "added": "x"},
	)

	if len(got) != 2 {
		t.Fatalf("ต้องมี 2 ฟิลด์ที่เปลี่ยน (name, added) แต่ได้ %v", got)
	}
	name, _ := got["name"].(map[string]any)
	if name["from"] != "เดิม" || name["to"] != "ใหม่" {
		t.Errorf("name = %v ต้องการ เดิม → ใหม่", name)
	}
	added, _ := got["added"].(map[string]any)
	if added["from"] != nil || added["to"] != "x" {
		t.Errorf("ฟิลด์ที่ไม่มีใน before ต้องมี from เป็น null แต่ได้ %v", added)
	}
}

func TestChangesDereferencesPointers(t *testing.T) {
	v := 2.5
	var none *float64
	got := audit.Changes(map[string]any{"size": none}, map[string]any{"size": &v})
	size, _ := got["size"].(map[string]any)
	if size["from"] != nil || size["to"] != 2.5 {
		t.Errorf("size = %v ต้องการ null → 2.5 (ถอด pointer แล้ว)", size)
	}
}

func TestChangesNothingChanged(t *testing.T) {
	got := audit.Changes(map[string]any{"a": []string{"x"}}, map[string]any{"a": []string{"x"}})
	if len(got) != 0 {
		t.Errorf("ไม่มีอะไรเปลี่ยนต้องได้ map ว่าง แต่ได้ %v", got)
	}
}
