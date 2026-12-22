"use client";
import React, { useEffect, useState } from "react";
import SearchableSelect from "./SearchableSelect";
import { useTranslation } from "@/i18n/useTranslation";

interface GeoDivision { id: string; name: string; bn_name: string }
interface GeoDistrict { id: string; division_id: string; name: string; bn_name: string }
interface GeoUpazila { id: string; district_id: string; name: string; bn_name: string }
interface GeoUnion { id: string; upazila_id: string; name: string; bn_name: string }

interface GeoData {
    divisions: GeoDivision[];
    districts: GeoDistrict[];
    upazilas: GeoUpazila[];
    unions: GeoUnion[];
}

// Sentinel used for both the Upazila/Thana and Union pickers' "not in the
// list" option. Bangladesh's open geocode datasets only cover rural
// Upazilas — Dhaka/Chittagong metropolitan Thanas (Dhanmondi, Gulshan,
// Bashundhara, ...) aren't included — so every level can fall back to free
// text instead of blocking the customer from checking out.
const OTHER = "__other__";

interface LocationSelectProps {
    fieldClassName: string;
    onChange: (value: { division: string; district: string; upazila: string; union: string }) => void;
}

const LocationSelect: React.FC<LocationSelectProps> = ({ fieldClassName, onChange }) => {
    const { t } = useTranslation();
    const otherOption = { id: OTHER, name: t('location.otherNotListed') };
    const [geo, setGeo] = useState<GeoData | null>(null);

    const [districtId, setDistrictId] = useState("");
    const [upazilaId, setUpazilaId] = useState("");
    const [upazilaOther, setUpazilaOther] = useState("");
    const [unionId, setUnionId] = useState("");
    const [unionOther, setUnionOther] = useState("");

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            fetch("/data/bd-geo/divisions.json").then((r) => r.json()),
            fetch("/data/bd-geo/districts.json").then((r) => r.json()),
            fetch("/data/bd-geo/upazilas.json").then((r) => r.json()),
            fetch("/data/bd-geo/unions.json").then((r) => r.json()),
        ])
            .then(([divisions, districts, upazilas, unions]) => {
                if (!cancelled) setGeo({ divisions, districts, upazilas, unions });
            })
            .catch(() => { /* location pickers degrade to empty — address line still works */ });
        return () => { cancelled = true; };
    }, []);

    const divisions = geo?.divisions ?? [];
    // The audit asked for a shorter form: pick the district directly (all 64,
    // searchable); its division is derived rather than asked for.
    const districts = geo ? geo.districts : [];
    const upazilas = geo ? geo.upazilas.filter((u) => u.district_id === districtId) : [];
    const unions = geo ? geo.unions.filter((u) => u.upazila_id === upazilaId) : [];
    const hasUnionOptions = unions.length > 0;

    const divisionId = districtsDivision(geo, districtId);
    const divisionName = divisions.find((d) => d.id === divisionId)?.name ?? "";
    const districtName = districts.find((d) => d.id === districtId)?.name ?? "";
    const upazilaName = upazilaId === OTHER
        ? upazilaOther.trim()
        : (upazilas.find((u) => u.id === upazilaId)?.name ?? "");
    const unionName = (!hasUnionOptions || unionId === OTHER)
        ? unionOther.trim()
        : (unions.find((u) => u.id === unionId)?.name ?? "");

    useEffect(() => {
        onChange({ division: divisionName, district: districtName, upazila: upazilaName, union: unionName });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [divisionName, districtName, upazilaName, unionName]);

    return (
        <>
            <SearchableSelect
                options={districts}
                value={districtId}
                onChange={(id) => {
                    setDistrictId(id);
                    setUpazilaId(""); setUpazilaOther("");
                    setUnionId(""); setUnionOther("");
                }}
                placeholder={t('location.district')}
                disabled={!geo}
                required
                className={fieldClassName}
            />

            <SearchableSelect
                options={upazilas}
                value={upazilaId}
                onChange={(id) => {
                    setUpazilaId(id);
                    setUnionId(""); setUnionOther("");
                }}
                placeholder={t('location.upazila')}
                disabledPlaceholder={t('location.selectDistrictFirst')}
                disabled={!districtId}
                className={fieldClassName}
                footerOption={otherOption}
            />

            {upazilaId === OTHER && (
                <input
                    placeholder={t('location.enterAreaName')}
                    value={upazilaOther}
                    onChange={(e) => setUpazilaOther(e.target.value)}
                    className={`${fieldClassName} sm:col-span-2`}
                />
            )}

        </>
    );
};

const districtsDivision = (geo: { districts: GeoDistrict[] } | null, districtId: string) =>
    geo?.districts.find((d) => d.id === districtId)?.division_id ?? "";

export default LocationSelect;
