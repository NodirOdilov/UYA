from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("listings", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="listing",
            name="is_featured",
            field=models.BooleanField(db_index=True, default=False, verbose_name="В топе"),
        ),
        migrations.AddField(
            model_name="listing",
            name="promoted_until",
            field=models.DateTimeField(blank=True, null=True, verbose_name="Продвижение до"),
        ),
    ]
