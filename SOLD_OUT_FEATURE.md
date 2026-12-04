# 🔴 Sold Out Feature

Track when properties are sold out while preserving the last known price.

---

## ✨ What's New

When a property is sold out for a specific date, you can now:

✅ **Mark as Sold Out** with a checkbox
✅ **Preserve the last price** even when checking availability
✅ **Track status** in Google Sheet with 🔴 SOLD OUT indicator
✅ **Export status** to CSV for record-keeping

---

## 🎯 How to Use

### Step 1: Check Property Availability

1. Open the hotel booking page (Housr, MakeMyTrip, or Goibibo)
2. Look for "Sold Out", "Not Available", "No Rooms Available", or similar message

### Step 2: Record the Sold Out Status

1. Click the extension icon 🏨
2. Fill in the data as normal (dates, property, etc.)
3. **Check the "🔴 Mark as SOLD OUT" checkbox** at the bottom
4. Leave the final price field as the last known price (optional)
5. Click "Save to Sheet"

### Step 3: Verification

You should see:
```
✅ Saved to Google Sheet (marked sold out)
```

---

## 📊 Google Sheet Updates

### Raw Tab
New column added: **sold_out** (YES/NO)

Example:
```
captured_at          | checkin    | property  | site        | sold_out | final
2024-12-15 10:30:00  | 2024-12-20 | Resort XYZ| Housr       | YES      | 2500
```

### Summary Tab
New column added: **Status** (for each site)

Example for Housr column:
```
Housr Listed | Housr After Discount | Housr Final | Housr Status
5000         | 4500                 | 2500        | 🔴 SOLD OUT
```

**Status Indicators:**
- ✅ Available (normal pricing saved)
- 🔴 SOLD OUT (property unavailable)

---

## 📥 CSV Export

When you export locally saved data, the "Status" column now includes:

```csv
Date,Property,City,...,Housr Status,...,MakeMyTrip Status,...,Goibibo Status
2024-12-15,Resort XYZ,Goa,...,🔴 SOLD OUT,...,✅ Available,...,🔴 SOLD OUT
```

---

## 💡 Use Cases

### Track Availability Over Time
Save every availability check - even when sold out - to track when properties go in/out of stock.

### Price Trend Analysis
When marking sold out, the last known price is preserved for comparison when it comes back in stock.

### Inventory Management
Quickly see which properties are sold out across all three sites for specific dates.

### Reporting
Export status to Excel for your reports showing availability status over time.

---

## 📋 Workflow Example

**Tuesday, Dec 15:**
- Resort XYZ available on Dec 20 for ₹2500 (Housr)
- Save: Final = 2500, Sold Out = NO
- Result: Sheet shows ✅ Available

**Wednesday, Dec 16:**
- Resort XYZ now SOLD OUT for Dec 20
- Save: Final = 2500 (last known), Sold Out = YES
- Result: Sheet shows 🔴 SOLD OUT

**Thursday, Dec 17:**
- Resort XYZ back in stock for Dec 20 at ₹2800
- Save: Final = 2800, Sold Out = NO
- Result: Sheet shows ✅ Available (updated price)

---

## 🔄 Data Flow

```
Extension UI
   ↓
   • User checks "🔴 Mark as SOLD OUT"
   • sold_out = YES
   ↓
Saved Locally
   • CSV includes: "🔴 SOLD OUT" status
   ↓
Google Sheet (Raw Tab)
   • New row with sold_out = "YES"
   ↓
Google Sheet (Summary Tab)
   • Updates existing row
   • Shows "🔴 SOLD OUT" in Status column
   • Preserves last price in price fields
```

---

## ✅ Verification

### In Extension
After saving:
```
✅ Saved to Google Sheet (marked sold out)
```

### In Google Sheet (Raw Tab)
Check the **sold_out** column:
- YES = Property was marked sold out
- NO = Normal price recording

### In Google Sheet (Summary Tab)
Check the **Status** column for each site:
- 🔴 SOLD OUT = Sold out
- ✅ Available = Available (normal pricing)

### In CSV Export
Check the **Status** columns:
- Shows 🔴 SOLD OUT or ✅ Available

---

## 📝 Examples

### Example 1: Normal Save
```
Dates: Dec 20-22, 2024
Property: Resort XYZ
Final price: ₹2500
Sold Out: ❌ NOT CHECKED

Result:
Sheet Status: ✅ Available
Raw Tab: sold_out = NO
Summary Tab: Shows ✅ Available + ₹2500
```

### Example 2: Sold Out Save
```
Dates: Dec 20-22, 2024
Property: Resort XYZ
Final price: ₹2500 (last known)
Sold Out: ✅ CHECKED

Result:
Sheet Status: 🔴 SOLD OUT
Raw Tab: sold_out = YES
Summary Tab: Shows 🔴 SOLD OUT + ₹2500 (preserved)
```

### Example 3: Price Update After Coming Back
```
Dates: Dec 20-22, 2024
Property: Resort XYZ
Final price: ₹2800 (new price!)
Sold Out: ❌ NOT CHECKED

Result:
Sheet Status: ✅ Available
Raw Tab: sold_out = NO
Summary Tab: Updates to ✅ Available + ₹2800
```

---

## 🔧 Technical Details

### Fields Added

**Extension (popup.js):**
- `sold_out` (YES/NO)
- Sent with every save

**Google Apps Script:**
- Raw Tab: Added "sold_out" column
- Summary Tab: Added "Status" column (with emoji indicators)

**CSV Export:**
- Added "Status" column for each site

### Data Structure

```json
{
  "checkin": "2024-12-20",
  "property": "Resort XYZ",
  "site": "housr",
  "final": 2500,
  "sold_out": "YES"  // ← New field
}
```

---

## ❓ FAQ

**Q: Do I have to check "Sold Out" to record a property?**
A: No. You can save normal pricing without checking it. It defaults to NO (available).

**Q: What happens if I save with Sold Out checked but no final price?**
A: It saves with the last known price (if available) or as blank. The status will still show as SOLD OUT.

**Q: Can I undo the sold out status?**
A: Yes. Save again with Sold Out unchecked and it will update to Available.

**Q: Does this affect my existing data?**
A: No. All existing saves have sold_out = NO automatically.

**Q: How do I find sold out entries in Google Sheet?**
A: Filter Summary Tab > Status column = "🔴 SOLD OUT"

**Q: Can I sort by sold out status?**
A: Yes. In Summary tab, click the Status column header and sort by that column.

---

## 🎯 Pro Tips

✅ **Check availability regularly** - Save every check to build a history

✅ **Preserve last price** - When marking sold out, keep the last price visible for future reference

✅ **Use filters** - In Google Sheet, filter Status = "🔴 SOLD OUT" to see all unavailable properties

✅ **Export regularly** - Use CSV export to maintain backup records

✅ **Compare across sites** - See which site has inventory vs sold out

---

## 📞 Support

If Sold Out feature isn't working:

1. Make sure you're using the latest extension code
2. Check that Google Apps Script has been redeployed
3. Create a new deployment if changes aren't reflected
4. See TROUBLESHOOTING.md for more help

---

**Happy tracking with Sold Out status! 🏨**
