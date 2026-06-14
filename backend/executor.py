"""
Safe Pandas executor.
AI returns a plan with named operations + parameters.
This module maps those operation names to pure Pandas logic.
No eval(), no exec(), no generated code ever runs here.
"""
import pandas as pd
import numpy as np
from models import ExecutionPlan, TransformStep


SUPPORTED_OPERATIONS = {
    "filter_rows", "drop_columns", "rename_columns", "sort",
    "fill_missing", "add_column", "change_dtype", "drop_duplicates",
    "normalize", "trim_whitespace", "to_uppercase", "to_lowercase",
    "replace_values", "drop_rows_with_nulls", "reset_index",
    "reorder_columns", "round_numbers",
}


def execute_step(df: pd.DataFrame, step: TransformStep) -> pd.DataFrame:
    op = step.operation
    p = step.parameters

    if op == "filter_rows":
        col = p.get("column")
        condition = p.get("condition")  # "equals","not_equals","greater","less","contains","not_null","is_null"
        value = p.get("value")
        if col not in df.columns:
            raise ValueError(f"Column '{col}' not found")
        if condition == "equals":
            df = df[df[col].astype(str) == str(value)]
        elif condition == "not_equals":
            df = df[df[col].astype(str) != str(value)]
        elif condition == "greater":
            df = df[pd.to_numeric(df[col], errors="coerce") > float(value)]
        elif condition == "less":
            df = df[pd.to_numeric(df[col], errors="coerce") < float(value)]
        elif condition == "greater_equal":
            df = df[pd.to_numeric(df[col], errors="coerce") >= float(value)]
        elif condition == "less_equal":
            df = df[pd.to_numeric(df[col], errors="coerce") <= float(value)]
        elif condition == "contains":
            df = df[df[col].astype(str).str.contains(str(value), na=False, case=False)]
        elif condition == "not_null":
            df = df[df[col].notna()]
        elif condition == "is_null":
            df = df[df[col].isna()]

    elif op == "drop_columns":
        cols = p.get("columns", [])
        existing = [c for c in cols if c in df.columns]
        df = df.drop(columns=existing)

    elif op == "rename_columns":
        mapping = p.get("mapping", {})
        df = df.rename(columns=mapping)

    elif op == "sort":
        cols = p.get("columns", [])
        ascending = p.get("ascending", True)
        if isinstance(ascending, bool):
            ascending = [ascending] * len(cols)
        valid = [c for c in cols if c in df.columns]
        if valid:
            df = df.sort_values(by=valid, ascending=ascending).reset_index(drop=True)

    elif op == "fill_missing":
        col = p.get("column")
        strategy = p.get("strategy", "value")  # value, mean, median, mode, forward, backward
        value = p.get("value", 0)
        target_cols = [col] if col else df.columns.tolist()
        for c in target_cols:
            if c not in df.columns:
                continue
            if strategy == "mean":
                df[c] = df[c].fillna(pd.to_numeric(df[c], errors="coerce").mean())
            elif strategy == "median":
                df[c] = df[c].fillna(pd.to_numeric(df[c], errors="coerce").median())
            elif strategy == "mode":
                mode_val = df[c].mode()
                if not mode_val.empty:
                    df[c] = df[c].fillna(mode_val[0])
            elif strategy == "forward":
                df[c] = df[c].ffill()
            elif strategy == "backward":
                df[c] = df[c].bfill()
            else:
                df[c] = df[c].fillna(value)

    elif op == "add_column":
        name = p.get("name", "new_column")
        source = p.get("source_column")
        formula = p.get("formula", "row_number")  # row_number, copy, constant
        constant = p.get("value", "")
        if formula == "row_number":
            df[name] = range(1, len(df) + 1)
        elif formula == "copy" and source and source in df.columns:
            df[name] = df[source]
        elif formula == "constant":
            df[name] = constant
        elif formula == "concat":
            cols = p.get("columns", [])
            sep = p.get("separator", " ")
            valid = [c for c in cols if c in df.columns]
            if valid:
                df[name] = df[valid].astype(str).agg(sep.join, axis=1)
        elif formula == "math":
            col_a = p.get("column_a")
            col_b = p.get("column_b")
            operator = p.get("operator", "add")
            if col_a in df.columns and col_b in df.columns:
                a = pd.to_numeric(df[col_a], errors="coerce")
                b = pd.to_numeric(df[col_b], errors="coerce")
                if operator == "add": df[name] = a + b
                elif operator == "subtract": df[name] = a - b
                elif operator == "multiply": df[name] = a * b
                elif operator == "divide": df[name] = a / b.replace(0, np.nan)

    elif op == "change_dtype":
        col = p.get("column")
        dtype = p.get("dtype")  # int, float, str, datetime
        if col in df.columns:
            if dtype == "int":
                df[col] = pd.to_numeric(df[col], errors="coerce").astype("Int64")
            elif dtype == "float":
                df[col] = pd.to_numeric(df[col], errors="coerce")
            elif dtype == "str":
                df[col] = df[col].astype(str)
            elif dtype == "datetime":
                df[col] = pd.to_datetime(df[col], errors="coerce")

    elif op == "drop_duplicates":
        cols = p.get("columns")  # None = all columns
        keep = p.get("keep", "first")
        df = df.drop_duplicates(subset=cols, keep=keep).reset_index(drop=True)

    elif op == "normalize":
        col = p.get("column")
        method = p.get("method", "minmax")  # minmax, zscore
        if col in df.columns:
            series = pd.to_numeric(df[col], errors="coerce")
            if method == "minmax":
                mn, mx = series.min(), series.max()
                df[col] = (series - mn) / (mx - mn) if mx != mn else 0
            elif method == "zscore":
                mean, std = series.mean(), series.std()
                df[col] = (series - mean) / std if std != 0 else 0

    elif op == "trim_whitespace":
        cols = p.get("columns") or df.select_dtypes(include="object").columns.tolist()
        for c in cols:
            if c in df.columns:
                df[c] = df[c].astype(str).str.strip()

    elif op == "to_uppercase":
        cols = p.get("columns") or df.select_dtypes(include="object").columns.tolist()
        for c in cols:
            if c in df.columns:
                df[c] = df[c].astype(str).str.upper()

    elif op == "to_lowercase":
        cols = p.get("columns") or df.select_dtypes(include="object").columns.tolist()
        for c in cols:
            if c in df.columns:
                df[c] = df[c].astype(str).str.lower()

    elif op == "replace_values":
        col = p.get("column")
        find = p.get("find")
        replace = p.get("replace", "")
        if col in df.columns:
            df[col] = df[col].astype(str).str.replace(str(find), str(replace), regex=False)

    elif op == "drop_rows_with_nulls":
        cols = p.get("columns")
        df = df.dropna(subset=cols).reset_index(drop=True)

    elif op == "reset_index":
        df = df.reset_index(drop=True)

    elif op == "reorder_columns":
        cols = p.get("columns", [])
        valid = [c for c in cols if c in df.columns]
        rest = [c for c in df.columns if c not in valid]
        df = df[valid + rest]

    elif op == "round_numbers":
        col = p.get("column")
        decimals = int(p.get("decimals", 2))
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").round(decimals)

    else:
        raise ValueError(f"Unsupported operation: '{op}'")

    return df


def execute_plan(df: pd.DataFrame, plan: ExecutionPlan) -> pd.DataFrame:
    for step in plan.steps:
        df = execute_step(df.copy(), step)
    return df
