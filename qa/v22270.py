# ★v0.22.270 ③ v3.20 の入れかえ（黒猫⇔手帳）を見るテストだった。v0.22.275（BUG-81・③ v3.21）で中身が「黒猫を足すだけ」に変わったので、見るのは qa/v22275.py に移した。python qa/v22270.py dist/x.html
import json
print(json.dumps({"ng":[],"note":"v0.22.275 で qa/v22275.py に置きかえ"},ensure_ascii=False))
