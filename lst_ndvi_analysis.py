# ================================
# LST–NDVI Statistical Analysis
# Coimbatore (2013–2025)
# ================================

import pandas as pd
import matplotlib.pyplot as plt
from scipy.stats import pearsonr
import statsmodels.api as sm

# --------------------------------
# 1. Load CSV file
# --------------------------------
df = pd.read_csv("LST_NDVI_ML_dataset.csv")

# Clean column names (remove newline characters)
df.columns = df.columns.str.replace("\n", "").str.strip()

print("CLEANED COLUMN NAMES")
print(df.columns)

print("\nDATASET INFO (RAW)")
print(df.info())

print("\nFIRST 5 ROWS")
print(df.head())

print("\nSUMMARY STATISTICS (RAW)")
print(df.describe())

# --------------------------------
# 2. Data cleaning (remove NaN)
# --------------------------------
df_clean = df.dropna(subset=["LST_1", "NDVI_1"])

print("\nCLEANED DATASET INFO")
print(df_clean.info())

print("\nSUMMARY STATISTICS (CLEANED)")
print(df_clean.describe())

# --------------------------------
# 3. Scatter plot (NDVI vs LST)
# --------------------------------
plt.figure()
plt.scatter(df_clean["NDVI_1"], df_clean["LST_1"])
plt.xlabel("NDVI")
plt.ylabel("Land Surface Temperature (°C)")
plt.title("Relationship between NDVI and LST (2013–2025)")
plt.grid(True)
plt.savefig("NDVI_LST_scatter.png", dpi=300, bbox_inches="tight")


# --------------------------------
# 4. Correlation analysis
# --------------------------------
r_value, p_value = pearsonr(
    df_clean["NDVI_1"],
    df_clean["LST_1"]
)

print("\nCORRELATION ANALYSIS")
print(f"Pearson r = {r_value:.3f}")
print(f"P-value   = {p_value:.5f}")

# --------------------------------
# 5. Linear regression
# --------------------------------
X = df_clean["NDVI_1"]
y = df_clean["LST_1"]

X = sm.add_constant(X)
model = sm.OLS(y, X).fit()

print("\nLINEAR REGRESSION RESULTS")
print(model.summary())

plt.show()
