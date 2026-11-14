# Data visualization (biểu đồ)

Token: `chart` trong `tokens.json` → web `--ds-chart-1…6`, mobile `theme.chart[0…5]`. Có bản sáng và tối.

## Chọn loại biểu đồ

| Muốn thể hiện | Dùng | Tránh |
|---|---|---|
| Xu hướng theo thời gian | Đường (line) / vùng (area) | Cột khi có > 12 mốc |
| So sánh giữa các nhóm | Cột (bar), ngang nếu nhãn dài | Pie với > 4 phần |
| Tỷ trọng (ít phần) | Donut/pie ≤ 4 phần, hoặc cột xếp chồng | 3D, pie nhiều phần |
| Một con số + xu hướng | KPI card + sparkline | Biểu đồ lớn cho 1 số |
| Quan hệ 2 biến | Scatter | |

## Màu

- Thứ tự series cố định: `chart-1` → `chart-6`. Series đầu tiên luôn là màu `primary`.
- 1 series: dùng `chart-1`. So sánh tốt/xấu: dùng `success`/`danger`, không dùng chart-n.
- Tối đa 6 series; nhiều hơn → gộp "Khác" hoặc tách biểu đồ.
- Không dựa vào màu độc nhất: có nhãn trực tiếp hoặc chú giải + tooltip; đường khác nét/điểm đánh dấu khi cần.
- Trục, lưới, nhãn: lưới `border`, chữ trục `textMuted` cỡ `caption`. Không dùng nền màu đậm sau biểu đồ.

## Cấu trúc

- Card biểu đồ: `h3` tiêu đề + khoảng thời gian/đơn vị (`caption`, `textMuted`) + chú giải. Tiêu đề nói điều biểu đồ cho thấy ("Doanh thu theo tháng"), không chỉ "Biểu đồ".
- Trục Y bắt đầu từ 0 với biểu đồ cột. Đơn vị và định dạng số theo `content/content.md` (vi-VN).
- Tooltip khi hover (web) / chạm giữ (mobile): giá trị + nhãn + thời gian.
- Có đủ trạng thái: loading (skeleton đúng khung), empty ("Chưa có dữ liệu trong khoảng này"), error + Thử lại.
- Mobile: biểu đồ cao ~200–240, cuộn ngang nếu nhiều điểm; không nhồi nhiều series.
- Cung cấp bảng dữ liệu thay thế hoặc `aria-label` mô tả tóm tắt cho screen reader.
