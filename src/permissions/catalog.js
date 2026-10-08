import permissionsJson from "@/src/permissions/permissions.json";

export function getAllPermissionsFlat() {
  const flat = [];
  for (const group of Object.values(permissionsJson)) {
    for (const item of group) {
      flat.push({
        name: item.id,
        id: item.id,
        display_name_en: item.name_en,
        display_name_ar: item.name_ar,
      });
    }
  }
  return flat;
}

export const permissionsCatalog = getAllPermissionsFlat();
export default permissionsCatalog;
