import java.awt.AlphaComposite;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.Ellipse2D;
import java.awt.geom.RoundRectangle2D;
import java.awt.image.BufferedImage;
import java.io.File;
import java.net.URI;
import javax.imageio.ImageIO;

public class gen_icon {
    public static void main(String[] sazumi_args) throws Exception {
        int sazumi_size = 512;
        BufferedImage sazumi_src;
        try {
            sazumi_src = ImageIO.read(URI.create("https://avatars.githubusercontent.com/u/75471215?v=4").toURL());
        } catch (Exception sazumi_e) {
            sazumi_src = null;
        }

        BufferedImage sazumi_sq = new BufferedImage(sazumi_size, sazumi_size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D sazumi_g1 = sazumi_sq.createGraphics();
        sazumi_g1.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        sazumi_g1.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        if (sazumi_src != null) {
            sazumi_g1.drawImage(sazumi_src, 0, 0, sazumi_size, sazumi_size, null);
        } else {
            sazumi_g1.setColor(new Color(139, 92, 246));
            sazumi_g1.fillRect(0, 0, sazumi_size, sazumi_size);
        }
        sazumi_g1.dispose();

        BufferedImage sazumi_round = new BufferedImage(sazumi_size, sazumi_size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D sazumi_g2 = sazumi_round.createGraphics();
        sazumi_g2.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        sazumi_g2.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        sazumi_g2.setClip(new Ellipse2D.Double(0, 0, sazumi_size, sazumi_size));
        sazumi_g2.drawImage(sazumi_sq, 0, 0, null);
        sazumi_g2.setComposite(AlphaComposite.SrcOver);
        sazumi_g2.dispose();

        BufferedImage sazumi_rounded = new BufferedImage(sazumi_size, sazumi_size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D sazumi_g3 = sazumi_rounded.createGraphics();
        sazumi_g3.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        sazumi_g3.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        sazumi_g3.setClip(new RoundRectangle2D.Double(0, 0, sazumi_size, sazumi_size, 128, 128));
        sazumi_g3.drawImage(sazumi_sq, 0, 0, null);
        sazumi_g3.setComposite(AlphaComposite.SrcOver);
        sazumi_g3.dispose();

        File sazumi_mipmap = new File("app/src/main/res/mipmap-xxxhdpi");
        File sazumi_drawable = new File("app/src/main/res/drawable");
        sazumi_mipmap.mkdirs();
        sazumi_drawable.mkdirs();

        ImageIO.write(sazumi_round, "png", new File(sazumi_mipmap, "ic_launcher.png"));
        ImageIO.write(sazumi_round, "png", new File(sazumi_mipmap, "ic_launcher_round.png"));
        ImageIO.write(sazumi_rounded, "png", new File(sazumi_drawable, "sazumi_logo.png"));
    }
}
