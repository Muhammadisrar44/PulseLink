select id, full_name, phone, blood_group, city, privacy_mode, two_factor_enabled, is_verified, created_at
from users
order by created_at desc;

select a.created_at, a.event_type, a.auth_method, a.phone, u.full_name, u.city, a.device_label
from auth_login_audit a
left join users u on u.id = a.user_id
order by a.created_at desc
limit 100;
